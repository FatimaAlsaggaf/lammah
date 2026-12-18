import type {LammahDatabase,Member,RenewalFollowup} from '../types/domain';
const DAY=86400000;
function dayInRiyadh(now:Date):number {
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return Date.parse(['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('-'));
}
export interface FollowupCandidate {
 member:Member; days:number; reasons:string[]; registrations:number; attendance:number; points:number; hasSurvey:boolean; lastActivity:string|null; record?:RenewalFollowup;
}
export type FollowupStatus='waiting'|'retry'|'contacted';
export function renewalFollowupStatus(row:FollowupCandidate):FollowupStatus{return row.record?.status??'waiting'}
export function countRenewalFollowups(rows:FollowupCandidate[]){
 const waiting=rows.filter(r=>renewalFollowupStatus(r)==='waiting').length;
 const retry=rows.filter(r=>renewalFollowupStatus(r)==='retry').length;
 const contacted=rows.filter(r=>renewalFollowupStatus(r)==='contacted').length;
 return {waiting,retry,contacted,pending:waiting+retry,total:rows.length};
}
export function filterRenewalFollowups(rows:FollowupCandidate[],status:'all'|FollowupStatus,query:string){
 const q=query.trim().toLocaleLowerCase('ar');
 return rows.filter(r=>(status==='all'||renewalFollowupStatus(r)===status)&&(!q||[r.member.fullName,r.member.email,r.member.phone??''].some(v=>v.toLocaleLowerCase('ar').includes(q))));
}
/** Transparent operational review rules, not a prediction or inference of dissatisfaction. */
export function getRenewalFollowupCandidates(db:LammahDatabase,now=new Date()):FollowupCandidate[]{
 const today=dayInRiyadh(now), nowMs=now.getTime();
 const horizon=Math.max(0,db.settings.renewalPromptDaysBefore||30);
 return db.members.flatMap(member=>{
  const due=Date.parse(member.renewalDate), joined=Date.parse(member.joinedAt);
  if(!Number.isFinite(due)||!Number.isFinite(joined))return [];
  const days=Math.round((due-today)/DAY);
  if(days<0||days>horizon)return [];
  // Membership cycle starts no earlier than recorded joining date or one year before renewal.
  const cycleStart=Math.max(joined,due-366*DAY);
  const within=(date:string)=>{const t=Date.parse(date);return Number.isFinite(t)&&t>=cycleStart&&t<=nowMs;};
  const reg=db.registrations.filter(r=>r.memberId===member.id&&r.status==='registered'&&within(r.registeredAt));
  const attendance=db.attendanceRecords.filter(a=>a.memberId===member.id&&a.verified&&within(a.verifiedAt));
  const points=db.pointsTransactions.filter(p=>p.memberId===member.id&&p.points>0&&within(p.createdAt));
  const notes=db.stickyNotes.filter(n=>n.memberId===member.id&&within(n.updatedAt||n.createdAt));
  const contributions=(db.contributionRequests??[]).filter(r=>r.memberId===member.id&&within(r.createdAt));
  const feedback=db.renewalFeedbacks.filter(f=>f.memberId===member.id&&within(f.submittedAt)).sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt))[0];
  const dates=[...reg.map(r=>r.registeredAt),...attendance.map(a=>a.verifiedAt),...points.map(p=>p.createdAt),...notes.map(n=>n.updatedAt||n.createdAt),...contributions.map(c=>c.createdAt)].sort((a,b)=>Date.parse(b)-Date.parse(a));
  const lastActivity=dates[0]??null;
  const reasons:string[]=[];
  const mature=today-joined>=30*DAY;
  if(mature&&!feedback&&!lastActivity)reasons.push('لا توجد مشاركة مسجلة خلال دورة العضوية','لم يُرسل تقييم التجديد');
  else if(mature&&!feedback&&lastActivity&&today-Date.parse(lastActivity)>=90*DAY)reasons.push('لا توجد مشاركة مسجلة خلال آخر 90 يومًا','لم يُرسل تقييم التجديد');
  if(feedback?.renewalIntent==='unsure')reasons.push('لم يحسم قرار التجديد');
  if(feedback?.renewalIntent==='not_renewing')reasons.push('أفاد بأنه لا ينوي التجديد');
  if(!reasons.length)return [];
  return [{member,days,reasons,registrations:reg.length,attendance:attendance.length,points:points.reduce((s,p)=>s+p.points,0),hasSurvey:Boolean(feedback),lastActivity,record:(db.renewalFollowups??[]).find(r=>r.memberId===member.id&&r.renewalDate===member.renewalDate)}];
 }).sort((a,b)=>a.days-b.days||a.member.fullName.localeCompare(b.member.fullName,'ar'));
}
export function saveRenewalFollowup(db:LammahDatabase,memberId:string,renewalDate:string,status:RenewalFollowup['status'],note:string,now=new Date()):LammahDatabase{
 if(!getRenewalFollowupCandidates(db,now).some(r=>r.member.id===memberId&&r.member.renewalDate===renewalDate))return db;
 const record:RenewalFollowup={memberId,renewalDate,status,note:note.trim().slice(0,500),updatedAt:now.toISOString()};
 return {...db,renewalFollowups:[record,...(db.renewalFollowups??[]).filter(r=>r.memberId!==memberId||r.renewalDate!==renewalDate)]};
}

/** Demonstration workflow storage, separate from the agent payload. */
export type GuestChannel='email'|'phone'|'none';
import type { LammahDatabase, MemberGoal, Opportunity } from '../types/domain';
export interface MemberEventFeedback {memberId:string;eventId:string;rating:number;feedback:string;updatedAt:string}
export interface GuestRegistration { id:string; eventId:string; name:string; createdAt:string; attended:boolean; attendanceSource?:'self'|'admin'; rating?:number; feedback?:string; channel:GuestChannel; contact?:string; consent:boolean; interested:boolean; contacted?:boolean }
export interface SocialDraft { id:string; eventId:string; content:string; scheduledAt:string; status:'draft'|'scheduled'|'cancelled'|'approved'; source:'template'|'ai'; updatedAt:string }
const KEY='lammah_event_workflows_v1';
interface Workflows { memberFeedback:MemberEventFeedback[]; guests:GuestRegistration[]; posts:SocialDraft[]; guestEventIds:string[] }
export function readWorkflows():Workflows {
 try {const raw=JSON.parse(localStorage.getItem(KEY)||'null');if(raw&&Array.isArray(raw.guests)&&Array.isArray(raw.posts)&&Array.isArray(raw.guestEventIds))return {...raw,memberFeedback:Array.isArray(raw.memberFeedback)?raw.memberFeedback:[]};}catch{}
 return {memberFeedback:[],guests:[],posts:[],guestEventIds:['opp-2','opp-5']};
}
export function writeWorkflows(next:Workflows){localStorage.setItem(KEY,JSON.stringify(next));}
export function setGuestAccess(eventId:string,enabled:boolean){const w=readWorkflows();writeWorkflows({...w,guestEventIds:enabled?[...new Set([...w.guestEventIds,eventId])]:w.guestEventIds.filter(id=>id!==eventId)});}
export function registerGuest(eventId:string,name:string){const w=readWorkflows();if(!w.guestEventIds.includes(eventId))throw new Error('هذه الفعالية غير متاحة للزوار.');const existing=w.guests.find(g=>g.eventId===eventId&&g.name===name);if(existing)return existing;const guest:GuestRegistration={id:crypto.randomUUID(),eventId,name,createdAt:new Date().toISOString(),attended:false,channel:'none',consent:false,interested:false};writeWorkflows({...w,guests:[guest,...w.guests]});return guest;}
export function updateGuest(id:string,patch:Partial<Omit<GuestRegistration,'id'|'eventId'|'createdAt'|'name'>>){const w=readWorkflows();writeWorkflows({...w,guests:w.guests.map(g=>g.id===id?{...g,...patch}:g)});}
export function saveSocialDraft(post:SocialDraft){const w=readWorkflows();writeWorkflows({...w,posts:[post,...w.posts.filter(p=>p.id!==post.id)]});}
export function resetEventWorkflows(){localStorage.removeItem(KEY);}
export function removeSocialDraft(id:string){const w=readWorkflows();writeWorkflows({...w,posts:w.posts.filter(p=>p.id!==id)});}
export function demoPost(event:{title:string;shortDescription:string;date:string;time:string;location:string;attendanceMode:string}){
return ['يسر جمعية تجربة العميل دعوتكم إلى '+event.title+'،','',event.shortDescription,'','التاريخ: '+event.date,'الوقت: '+event.time,'المكان: '+event.location,'طريقة الحضور: '+event.attendanceMode,'','تابعوا قنوات الجمعية الرسمية للاطلاع على تفاصيل التسجيل.','#تجربة_العميل #جمعية_تجربة_العميل'].join('\n');
}

export function eventDateReached(event:Pick<Opportunity,'date'>,now=new Date()){
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const date=['year','month','day'].map(t=>today.find(p=>p.type===t)?.value).join('-');
 return /^\d{4}-\d{2}-\d{2}$/.test(event.date)&&event.date<=date;
}
export function saveMemberEventFeedback(db:LammahDatabase,memberId:string,eventId:string,rating:number,feedback:string){
 if(!Number.isInteger(rating)||rating<1||rating>5||!db.attendanceRecords.some(a=>a.memberId===memberId&&a.opportunityId===eventId&&a.verified))throw new Error('التقييم متاح بعد حضور الفعالية.');
 const w=readWorkflows();const record={memberId,eventId,rating,feedback:feedback.trim().slice(0,1000),updatedAt:new Date().toISOString()};
 writeWorkflows({...w,memberFeedback:[record,...w.memberFeedback.filter(f=>f.memberId!==memberId||f.eventId!==eventId)]});
 return record;
}
export function submitGuestEventFeedback(db:LammahDatabase,id:string,rating:number,feedback:string,attended:boolean,patch:Pick<GuestRegistration,'channel'|'contact'|'consent'|'interested'>){
 const w=readWorkflows();const guest=w.guests.find(g=>g.id===id);const event=db.opportunities.find(e=>e.id===guest?.eventId);
 if(!guest||!event||!eventDateReached(event)||!(attended||guest.attended)||!Number.isInteger(rating)||rating<1||rating>5)throw new Error('اختر فعالية حضرتها وحدد تقييمك.');
 const consent=patch.consent&&patch.channel!=='none'&&Boolean(patch.contact);
 updateGuest(id,{rating,feedback:feedback.trim().slice(0,1000),attended:true,attendanceSource:guest.attended&&guest.attendanceSource!=='self'?'admin':'self',interested:patch.interested,channel:consent?patch.channel:'none',contact:consent?patch.contact:undefined,consent,contacted:false});
}
/** Counts distinct attended events matching an explicitly selected topic or a goal category.
 * It is a participation indicator, not a measure of goal achievement. */
export function relatedAttendanceCount(db:LammahDatabase,goal:MemberGoal){
 const norm=(s:string)=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\u0600-\u06FFa-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
 const topics=goal.topics.map(norm).filter(t=>t.length>=3);
 const matches:Partial<Record<MemberGoal['category'],Opportunity['category'][]>>={professional_skills:['ورشة عمل'],events_workshops:['ورشة عمل','لقاء حواري'],networking:['تواصل مهني','لقاء حواري'],volunteering:['تطوع مهني'],career_opportunities:['فرصة مهنية','إرشاد وتطوير'],knowledge_sharing:['إرشاد وتطوير']};
 const verified=new Set(db.attendanceRecords.filter(a=>a.memberId===goal.memberId&&a.verified).map(a=>a.opportunityId));
 return db.opportunities.filter(o=>verified.has(o.id)&&(matches[goal.category]?.includes(o.category)||o.tags.map(norm).filter(t=>t.length>=3).some(t=>topics.some(p=>t.includes(p)||p.includes(t))))).length;
}

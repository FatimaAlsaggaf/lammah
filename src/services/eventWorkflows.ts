/** Demonstration workflow storage, separate from the agent payload. */
export type GuestChannel='email'|'phone'|'none';
export interface GuestRegistration { id:string; eventId:string; name:string; createdAt:string; attended:boolean; rating?:number; feedback?:string; channel:GuestChannel; contact?:string; consent:boolean; interested:boolean; contacted?:boolean }
export interface SocialDraft { id:string; eventId:string; content:string; scheduledAt:string; status:'draft'|'scheduled'|'cancelled'|'approved'; source:'template'|'ai'; updatedAt:string }
const KEY='lammah_event_workflows_v1';
interface Workflows { guests:GuestRegistration[]; posts:SocialDraft[]; guestEventIds:string[] }
export function readWorkflows():Workflows {
 try {const raw=JSON.parse(localStorage.getItem(KEY)||'null');if(raw&&Array.isArray(raw.guests)&&Array.isArray(raw.posts)&&Array.isArray(raw.guestEventIds))return raw;}catch{}
 return {guests:[],posts:[],guestEventIds:['opp-2','opp-5']};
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

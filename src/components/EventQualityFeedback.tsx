import {PortalSelect,PortalDate} from './PortalControls';
import {GuestContactActions} from './GuestContactActions';
import React,{useState} from 'react';
import {Star,Users,MessageSquare,CheckCircle2} from 'lucide-react';
import {useLammah} from '../context/LammahContext';
import {readWorkflows,saveMemberEventFeedback,updateGuest} from '../services/eventWorkflows';
const primary='rounded-xl bg-[var(--cxa-indigo)] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-45';
const field='w-full rounded-xl border border-[var(--cxa-line)] bg-white px-3 py-2.5 text-sm';
function Rating({value,onChange}:{value:number;onChange:(n:number)=>void}){
return <div className="flex gap-1" role="group" aria-label="التقييم من خمس نجوم">{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={n+' من 5'} aria-pressed={n===value} onClick={()=>onChange(n)} className={'rounded-lg p-2 '+(n<=value?'text-[#A66E45] bg-[#FAF2EA]':'text-slate-400')}><Star className="w-5 h-5" fill={n<=value?'currentColor':'none'}/></button>)}</div>
}
export function MemberEventRating({eventId}:{eventId:string}){
 const {db,activeMember}=useLammah();
 const existing=readWorkflows().memberFeedback.find(f=>f.memberId===activeMember.id&&f.eventId===eventId);
 const [rating,setRating]=useState(existing?.rating??0),[feedback,setFeedback]=useState(existing?.feedback??''),[notice,setNotice]=useState('');
 return <form className="rounded-2xl border border-[var(--cxa-line)] p-4 space-y-3" onSubmit={e=>{e.preventDefault();try{saveMemberEventFeedback(db,activeMember.id,eventId,rating,feedback);setNotice('شكرًا لك، تم حفظ تقييمك.')}catch(e){setNotice(e instanceof Error?e.message:'تعذر حفظ التقييم.')}}}>
 <h3 className="font-bold text-sm flex gap-2 items-center"><MessageSquare className="h-4 w-4 text-[var(--cxa-indigo)]"/> قيّم الفعالية</h3>
 <Rating value={rating} onChange={setRating}/><textarea aria-label="رأيك في الفعالية" className={field} rows={3} maxLength={1000} placeholder="ما الذي أعجبك؟ وما الذي يمكن تحسينه؟" value={feedback} onChange={e=>setFeedback(e.target.value)}/>
 <button className={primary} disabled={!rating} type="submit">{existing?'تحديث التقييم':'إرسال التقييم'}</button>{notice&&<p role="status" className="text-xs text-[var(--cxa-indigo)]">{notice}</p>}</form>
}
export function EventQualityPanel(){
 const {db}=useLammah();const [w,setW]=useState(readWorkflows);const [filter,setFilter]=useState<'all'|'member'|'guest'>('all');const [eventId,setEventId]=useState('all');
 const entries=[...w.memberFeedback.map(f=>({key:f.memberId+'-'+f.eventId,eventId:f.eventId,rating:f.rating,feedback:f.feedback,name:db.members.find(m=>m.id===f.memberId)?.fullName||'عضو',kind:'member' as const,guest:undefined,sample:f.sample})),...w.guests.filter(g=>g.rating!==undefined).map(g=>({key:g.id,eventId:g.eventId,rating:g.rating!,feedback:g.feedback||'',name:g.name,kind:'guest' as const,guest:g,sample:g.sample}))];
 const byEvent=entries.filter(f=>eventId==='all'||f.eventId===eventId);const visible=byEvent.filter(f=>filter==='all'||f.kind===filter);
 const average=byEvent.length?(byEvent.reduce((s,f)=>s+f.rating,0)/byEvent.length).toFixed(1):'—';
 return <section className="lammah-card rounded-2xl p-5 sm:p-6 space-y-4"><div className="flex items-center gap-2"><Users className="h-5 w-5 text-[var(--cxa-indigo)]"/><h3 className="font-bold">جودة الفعاليات</h3></div>
 <label className="block text-xs font-bold">الفعالية<PortalSelect className={field+' mt-1'} value={eventId} onChange={e=>setEventId(e.target.value)}><option value="all">جميع الفعاليات</option>{db.opportunities.map(o=><option key={o.id} value={o.id}>{o.title}</option>)}</PortalSelect></label>
 <p className="text-xs leading-relaxed text-[var(--cxa-slate)]">متوسط تقييم الحاضرين من خمس نجوم، حسب الفعالية المحددة.</p><div className="grid grid-cols-3 gap-2">{[[average,'متوسط التقييم / 5'],[byEvent.filter(f=>f.kind==='member').length,'تقييمات الأعضاء'],[byEvent.filter(f=>f.kind==='guest').length,'تقييمات الزوار']].map(([n,t])=><div key={t} className="rounded-xl bg-[var(--cxa-mist)]/50 p-3 text-center"><p className="text-2xl font-bold text-[var(--cxa-indigo)] tabular-nums">{n}</p><p className="text-xs mt-1">{t}</p></div>)}</div>
 <div className="flex flex-wrap gap-2">{([['all','الكل'],['member','الأعضاء'],['guest','الزوار']] as const).map(([key,label])=><button key={key} onClick={()=>setFilter(key)} aria-pressed={filter===key} className={'rounded-full px-4 py-2 text-xs font-bold '+(filter===key?'bg-[var(--cxa-indigo)] text-white':'bg-[var(--cxa-mist)] text-[var(--cxa-indigo)]')}>{label}</button>)}</div>
 {visible.length===0?<p className="py-8 text-center text-sm text-[var(--cxa-slate)]">تظهر تقييمات المشاركين هنا بعد الفعاليات.</p>:visible.map(f=><article key={f.key} className="rounded-xl border border-[var(--cxa-line)] p-4 space-y-2"><div className="flex items-center justify-between gap-2"><div><p className="text-sm font-bold">{f.name} <span className="text-xs font-normal text-[var(--cxa-slate)]">· {f.kind==='member'?'عضو':'زائر'}{f.sample?' · مثال توضيحي':''}</span></p><p className="text-xs text-[var(--cxa-slate)]">{db.opportunities.find(o=>o.id===f.eventId)?.title}</p></div><span className="inline-flex gap-1 items-center font-bold text-[#A66E45]"><Star className="h-4 w-4 fill-current"/>{f.rating}/5</span></div><p className="text-sm leading-7">{f.feedback||'بدون تعليق'}</p>{f.guest&&<div className="border-t border-[var(--cxa-line)] pt-2 text-xs space-y-2"><p className="text-[var(--cxa-slate)]">{f.guest.attendanceSource==='self'?'حضور بإقرار الزائر':'حضور معتمد'}</p><p className="font-semibold text-[var(--cxa-indigo)]">{f.guest.interested?'مهتم بالعضوية':'لا يوجد اهتمام مسجل'} · {f.guest.consent&&f.guest.contact?'وافق على التواصل':'لا يوجد إذن للتواصل'}</p>{f.guest.consent&&f.guest.contact&&<><p>{f.guest.channel==='email'?'البريد الإلكتروني: ':'الجوال: '}<span dir="ltr" className="break-all">{f.guest.contact}</span></p><GuestContactActions guest={f.guest} onContacted={()=>{updateGuest(f.guest!.id,{contacted:true});setW(readWorkflows())}}/></>}</div>}</article>)}</section>
}

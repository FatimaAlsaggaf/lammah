import React,{useState} from 'react';
import {AlertCircle,ChevronDown,Mail,Phone,CheckCircle2} from 'lucide-react';
import {useLammah} from '../context/LammahContext';
import {getRenewalFollowupCandidates,saveRenewalFollowup} from '../services/renewalFollowup';
import {RenewalContactComposer} from './RenewalContactComposer';
import type {RenewalFollowup} from '../types/domain';

export function RenewalFollowupPanel(){
 const {db,commitDb,showToast}=useLammah();
 const rows=getRenewalFollowupCandidates(db);
 const pending=rows.filter(r=>r.record?.status!=='contacted').length;
 const [expanded,setExpanded]=useState(false);
 const [editing,setEditing]=useState<string|null>(null);
 const [note,setNote]=useState('');
 const [status,setStatus]=useState<RenewalFollowup['status']>('contacted');
 return <div className="mt-5 border-t border-[var(--cxa-line)] pt-4 space-y-3">
  <button type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)} className="w-full rounded-xl border border-[var(--cxa-line)] bg-[var(--cxa-mist)]/35 p-4 flex items-center justify-between gap-3 text-right">
   <span className="flex items-start gap-3 min-w-0"><AlertCircle className="h-5 w-5 mt-1 shrink-0 text-[var(--cxa-amber-text)]"/><span><b className="block text-sm sm:text-base text-[var(--cxa-indigo)]">متابعة مبكرة قبل التجديد</b><span className="block text-xs mt-1 text-[var(--cxa-slate)]">أعضاء يحتاجون إلى تواصل لفهم تجربتهم</span></span></span>
   <span className="flex items-center gap-3 shrink-0"><b className="text-2xl tabular-nums text-[var(--cxa-indigo)]">{pending}</b><ChevronDown className={'h-4 w-4 transition-transform '+(expanded?'rotate-180':'')}/></span>
  </button>
  {expanded&&<div className="space-y-3"><p className="text-xs leading-relaxed text-[var(--cxa-slate)]">تُعرض العضويات المقبلة على التجديد خلال {db.settings.renewalPromptDaysBefore} يومًا عند غياب المشاركة والتقييم، أو وجود نية تجديد غير مؤكدة. هذه إشارات للمراجعة وليست حكمًا على رضا العضو.</p>
  {rows.length===0?<p className="rounded-xl bg-[var(--cxa-mist)]/30 p-4 text-center text-sm">لا توجد حالات مطابقة حاليًا.</p>:rows.map(r=><article key={r.member.id} className="rounded-xl border border-[var(--cxa-line)] p-4 space-y-3">
   <div className="flex flex-wrap items-start justify-between gap-2"><div><h4 className="font-bold text-[var(--cxa-indigo)]">{r.member.fullName}</h4><p className="mt-1 text-xs text-[var(--cxa-slate)]">عضوية {r.member.membershipTier} · التجديد {r.member.renewalDate}</p></div><span className="rounded-full bg-[var(--cxa-mist)] px-3 py-1 text-xs font-bold text-[var(--cxa-indigo)]">{r.days===0?'موعد التجديد اليوم':'متبقي '+r.days+' يومًا'}</span></div>
   <div className="flex flex-wrap gap-1.5">{r.reasons.map(reason=><span key={reason} className="rounded-md bg-[var(--cxa-mist)]/55 px-2 py-1 text-xs">{reason}</span>)}</div>
   <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">{[[r.registrations,'تسجيلات'],[r.attendance,'حضور معتمد'],[r.points,'نقاط'],[r.hasSurvey?'مكتمل':'لم يُرسل','تقييم التجديد']].map(([v,t])=><div key={t} className="rounded-lg bg-[var(--cxa-mist)]/30 p-2"><b className="block text-sm text-[var(--cxa-indigo)]">{v}</b><span className="text-[11px] text-[var(--cxa-slate)]">{t}</span></div>)}</div>
   <div className="text-xs space-y-2 border-t border-[var(--cxa-line)] pt-3"><div className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-[var(--cxa-indigo)]"/><span>البريد المسجل:</span><span dir="ltr" className="break-all">{r.member.email||'غير متوفر'}</span></div><div className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0 text-[var(--cxa-indigo)]"/><span>الجوال المسجل:</span><span dir="ltr">{r.member.phone||'غير متوفر في النموذج'}</span></div><p className="text-[11px] text-[var(--cxa-slate)]">بيانات العضوية التجريبية · الرقم المشترك مخصص للعرض.</p></div>
   <RenewalContactComposer candidate={r}/>
   {r.record&&<div className="rounded-lg bg-[var(--cxa-mist)]/45 p-3 text-xs space-y-1"><p className="font-bold flex items-center gap-1"><CheckCircle2 className="h-4 w-4"/>{r.record.status==='contacted'?'تم توثيق التواصل':'تحتاج إعادة متابعة'}</p>{r.record.note&&<p className="whitespace-pre-wrap break-words">{r.record.note}</p>}<p className="text-[var(--cxa-slate)]">{r.record.updatedAt.slice(0,10)}</p></div>}
   {editing===r.member.id?<form className="space-y-2" onSubmit={e=>{e.preventDefault();const next=saveRenewalFollowup(db,r.member.id,r.member.renewalDate,status,note);if(next!==db){commitDb(next);showToast('تم حفظ نتيجة المتابعة.')}setEditing(null)}}>
    <label className="block text-xs font-semibold">نتيجة المتابعة<select className="block w-full mt-1 rounded-lg border border-[var(--cxa-line)] bg-white p-2 text-sm text-[var(--cxa-ink-text)]" value={status} onChange={e=>setStatus(e.target.value as RenewalFollowup['status'])}><option value="contacted">تم التواصل مع العضو</option><option value="retry">تحتاج إعادة متابعة</option></select></label>
    <label className="block text-xs font-semibold">ملاحظات التواصل (اختياري)<textarea className="block w-full mt-1 rounded-lg border border-[var(--cxa-line)] bg-white p-2 text-sm text-[var(--cxa-ink-text)]" rows={2} maxLength={500} value={note} onChange={e=>setNote(e.target.value)} placeholder="مثل: يرغب في ورش حضورية مساءً"/></label>
    <div className="flex gap-2"><button type="submit" className="rounded-lg bg-[var(--cxa-indigo)] text-white px-4 py-2 text-xs font-bold">حفظ المتابعة</button><button type="button" onClick={()=>setEditing(null)} className="px-3 py-2 text-xs">إلغاء</button></div>
   </form>:<button type="button" onClick={()=>{setEditing(r.member.id);setNote(r.record?.note||'');setStatus(r.record?.status||'contacted')}} className="rounded-lg bg-[var(--cxa-indigo)] text-white px-4 py-2 text-xs font-bold">{r.record?'تحديث المتابعة':'توثيق نتيجة التواصل'}</button>}
  </article>)}</div>}
 </div>;
}

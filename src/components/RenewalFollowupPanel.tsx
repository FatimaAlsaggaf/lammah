import React,{useMemo,useState} from 'react';
import {AlertCircle,ChevronDown,Mail,Phone,CheckCircle2,Search,ArrowLeft,ArrowRight,Clock,History} from 'lucide-react';
import {useLammah} from '../context/LammahContext';
import {getRenewalFollowupCandidates,saveRenewalFollowup,countRenewalFollowups,filterRenewalFollowups,renewalFollowupStatus,type FollowupStatus} from '../services/renewalFollowup';
import {RenewalContactComposer} from './RenewalContactComposer';
import type {RenewalFollowup} from '../types/domain';
const PAGE_SIZE=10;
const statusLabels={waiting:'بانتظار التواصل',retry:'إعادة متابعة',contacted:'تم التواصل'};
const statusStyles={waiting:'bg-[#F5EBDD] text-[#876122]',retry:'bg-[#F4E7F0] text-[#91486F]',contacted:'bg-[#E7F2E9] text-[#38734C]'};

export function RenewalFollowupPanel(){
 const {db,commitDb,showToast}=useLammah();
 const rows=useMemo(()=>getRenewalFollowupCandidates(db),[db]);
 const counts=countRenewalFollowups(rows);
 const [filter,setFilter]=useState<'all'|FollowupStatus>('all');
 const [query,setQuery]=useState('');
 const [page,setPage]=useState(1);
 const [expanded,setExpanded]=useState<string|null>(null);
 const [editing,setEditing]=useState<string|null>(null);
 const [note,setNote]=useState('');
 const [status,setStatus]=useState<RenewalFollowup['status']>('contacted');
 const [historyOpen,setHistoryOpen]=useState(false);
 const [historyPage,setHistoryPage]=useState(1);
 const visible=filterRenewalFollowups(rows,filter,query);
 const pages=Math.max(1,Math.ceil(visible.length/PAGE_SIZE));
 const currentPage=Math.min(page,pages);
 const pageRows=visible.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
 const currentKeys=new Set(rows.map(r=>r.member.id+'|'+r.member.renewalDate));
 const history=(db.renewalFollowups??[]).filter(r=>!currentKeys.has(r.memberId+'|'+r.renewalDate)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
 const historyPages=Math.max(1,Math.ceil(history.length/PAGE_SIZE));
 const hp=Math.min(historyPage,historyPages);
 const resetView=()=>{setPage(1);setExpanded(null);setEditing(null)};
 const selectFilter=(v:'all'|FollowupStatus)=>{setFilter(v);resetView()};
 const changePage=(v:number)=>{setPage(v);setExpanded(null);setEditing(null)};
 return <div className="space-y-4">
  <div className="grid grid-cols-3 gap-2 sm:gap-4">
   {([{id:'waiting',Icon:Clock},{id:'retry',Icon:AlertCircle},{id:'contacted',Icon:CheckCircle2}] as const).map(({id,Icon})=><button type="button" key={id} aria-pressed={filter===id} onClick={()=>selectFilter(filter===id?'all':id)} className={'lammah-card rounded-2xl min-w-0 p-3 sm:p-5 text-right transition-colors '+(filter===id?'ring-2 ring-[var(--cxa-indigo)]':'hover:bg-[var(--cxa-mist)]/30')}><span className={'inline-grid w-8 h-8 place-items-center rounded-lg '+statusStyles[id]}><Icon className="w-4 h-4"/></span><b className="block mt-2 text-2xl sm:text-3xl tabular-nums text-[var(--cxa-indigo)]">{counts[id]}</b><span className="block mt-1 text-xs leading-snug text-[var(--cxa-slate)]">{statusLabels[id]}</span></button>)}
  </div>
  <section className="lammah-card rounded-2xl p-4 sm:p-5 space-y-4">
   <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-[var(--cxa-indigo)]">المتابعة الاستباقية</h3><span className="text-xs text-[var(--cxa-slate)]">خلال {db.settings.renewalPromptDaysBefore} يومًا قبل التجديد · {counts.total} حالة</span></div>
   <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
    <label className="flex items-center gap-2 min-w-0 flex-1 rounded-xl border border-[var(--cxa-line)] bg-white px-3 py-2.5"><Search className="w-4 h-4 shrink-0 text-[var(--cxa-slate)]"/><input aria-label="البحث عن عضو" className="w-full min-w-0 bg-transparent outline-none text-sm" value={query} placeholder="ابحث عن عضو..." onChange={e=>{setQuery(e.target.value);resetView()}}/></label>
    <div className="flex gap-1 flex-wrap" role="group" aria-label="حالة المتابعة">{(['all','waiting','retry','contacted'] as const).map(id=><button type="button" key={id} aria-pressed={filter===id} onClick={()=>selectFilter(id)} className={'rounded-lg px-3 py-2 text-xs font-semibold '+(filter===id?'bg-[var(--cxa-indigo)] text-white':'bg-[var(--cxa-mist)]/50 text-[var(--cxa-indigo)]')}>{id==='all'?'جميع الحالات':statusLabels[id]}</button>)}</div>
   </div>
   <p className="text-xs text-[var(--cxa-slate)]">مرتبة حسب أقرب موعد تجديد · {visible.length} نتيجة</p>
   {pageRows.length===0?<div className="rounded-xl bg-[var(--cxa-mist)]/30 p-8 text-center"><CheckCircle2 className="mx-auto w-7 h-7 text-[var(--cxa-indigo)]"/><p className="mt-2 text-sm font-bold">لا توجد حالات مطابقة</p><p className="text-xs mt-1 text-[var(--cxa-slate)]">{query||filter!=='all'?'جرّب البحث أو تغيير حالة المتابعة.':'تظهر الحالات هنا عند الحاجة إلى التواصل المبكر.'}</p></div>:pageRows.map(r=>{
    const id=r.member.id+'|'+r.member.renewalDate;
    const open=expanded===id;
    const state=renewalFollowupStatus(r);
    return <article key={id} className="rounded-xl border border-[var(--cxa-line)] overflow-hidden">
      <button type="button" aria-expanded={open} onClick={()=>{setExpanded(open?null:id);setEditing(null)}} className="w-full flex flex-wrap sm:flex-nowrap justify-between items-center gap-3 px-3 sm:px-4 py-3 text-right hover:bg-[var(--cxa-mist)]/25">
       <span className="flex-1 min-w-[120px]"><b className="block text-sm text-[var(--cxa-indigo)]">{r.member.fullName}</b><small className="block mt-1 text-[var(--cxa-slate)]">{r.member.membershipTier} · التجديد {r.member.renewalDate}</small></span>
       <span className="flex flex-wrap items-center gap-2"><span className={'rounded-full px-2.5 py-1 text-[11px] font-bold '+statusStyles[state]}>{statusLabels[state]}</span><span className="text-xs font-semibold text-[var(--cxa-indigo)]">{r.days===0?'اليوم':'متبقي '+r.days+' يومًا'}</span><ChevronDown className={'w-4 h-4 transition-transform '+(open?'rotate-180':'')}/></span>
      </button>
      {open&&<div className="border-t border-[var(--cxa-line)] p-3 sm:p-4 space-y-3">
       <div className="flex flex-wrap gap-1.5">{r.reasons.filter(reason=>reason!=='لم يُرسل تقييم التجديد').map(reason=><span key={reason} className="rounded-md bg-[var(--cxa-mist)]/55 px-2 py-1 text-xs">{reason==='لا توجد مشاركة مسجلة خلال دورة العضوية'?'غياب المشاركة':reason==='لا توجد مشاركة مسجلة خلال آخر 90 يومًا'?'انخفاض التفاعل مؤخرًا':reason}</span>)}</div>
   <div className="grid grid-cols-3 gap-2 text-center">{[[r.registrations,'تسجيلات'],[r.attendance,'حضور معتمد'],[r.points,'نقاط']].map(([v,t])=><div key={t} className="rounded-lg bg-[var(--cxa-mist)]/30 p-2"><b className="block text-sm text-[var(--cxa-indigo)]">{v}</b><span className="text-[11px] text-[var(--cxa-slate)]">{t}</span></div>)}</div>
   <div className="text-xs space-y-2 border-t border-[var(--cxa-line)] pt-3"><div className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-[var(--cxa-indigo)]"/><span>البريد المسجل:</span><span dir="ltr" className="break-all">{r.member.email||'غير متوفر'}</span></div><div className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0 text-[var(--cxa-indigo)]"/><span>الجوال المسجل:</span><span dir="ltr">{r.member.phone||'غير مسجل'}</span></div></div>
   <RenewalContactComposer candidate={r}/>
   {r.record&&<div className="rounded-lg bg-[var(--cxa-mist)]/45 p-3 text-xs space-y-1"><p className="font-bold flex items-center gap-1"><CheckCircle2 className="h-4 w-4"/>{r.record.status==='contacted'?'تم توثيق التواصل':'تحتاج إعادة متابعة'}</p>{r.record.note&&<p className="whitespace-pre-wrap break-words">{r.record.note}</p>}<p className="text-[var(--cxa-slate)]">{r.record.updatedAt.slice(0,10)}</p></div>}
   {editing===r.member.id?<form className="space-y-2" onSubmit={e=>{e.preventDefault();const next=saveRenewalFollowup(db,r.member.id,r.member.renewalDate,status,note);if(next!==db){commitDb(next);showToast('تم حفظ نتيجة المتابعة.');setEditing(null)}else{showToast('لم تعد هذه الحالة ضمن المتابعة الحالية.','info');setEditing(null)}}}>
    <label className="block text-xs font-semibold">نتيجة المتابعة<select className="block w-full mt-1 rounded-lg border border-[var(--cxa-line)] bg-white p-2 text-sm text-[var(--cxa-ink-text)]" value={status} onChange={e=>setStatus(e.target.value as RenewalFollowup['status'])}><option value="contacted">تم التواصل مع العضو</option><option value="retry">تحتاج إعادة متابعة</option></select></label>
    <label className="block text-xs font-semibold">ملاحظات التواصل (اختياري)<textarea className="block w-full mt-1 rounded-lg border border-[var(--cxa-line)] bg-white p-2 text-sm text-[var(--cxa-ink-text)]" rows={2} maxLength={500} value={note} onChange={e=>setNote(e.target.value)} placeholder="مثل: يرغب في ورش حضورية مساءً"/></label>
    <div className="flex gap-2"><button type="submit" className="rounded-lg bg-[var(--cxa-indigo)] text-white px-4 py-2 text-xs font-bold">حفظ المتابعة</button><button type="button" onClick={()=>setEditing(null)} className="px-3 py-2 text-xs">إلغاء</button></div>
   </form>:<button type="button" onClick={()=>{setEditing(r.member.id);setNote(r.record?.note||'');setStatus(r.record?.status||'contacted')}} className="rounded-lg bg-[var(--cxa-indigo)] text-white px-4 py-2 text-xs font-bold">{r.record?'تحديث المتابعة':'توثيق نتيجة التواصل'}</button>}

      </div>}
    </article>
   })}
   {visible.length>PAGE_SIZE&&<div className="flex items-center justify-between gap-2 border-t border-[var(--cxa-line)] pt-3"><button type="button" disabled={currentPage===1} onClick={()=>changePage(currentPage-1)} className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold text-[var(--cxa-indigo)] disabled:opacity-35"><ArrowRight className="w-4 h-4"/>السابق</button><span className="text-xs tabular-nums">{currentPage} / {pages}</span><button type="button" disabled={currentPage>=pages} onClick={()=>changePage(currentPage+1)} className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold text-[var(--cxa-indigo)] disabled:opacity-35">التالي<ArrowLeft className="w-4 h-4"/></button></div>}
  </section>
  {history.length>0&&<section className="lammah-card rounded-2xl p-4 sm:p-5"><button type="button" aria-expanded={historyOpen} onClick={()=>setHistoryOpen(v=>!v)} className="w-full flex items-center justify-between gap-2 text-right"><span className="flex items-center gap-2 text-sm font-bold text-[var(--cxa-indigo)]"><History className="w-5 h-5"/>سجل المتابعة السابق ({history.length})</span><ChevronDown className={'w-4 h-4 '+(historyOpen?'rotate-180':'')}/></button>{historyOpen&&<div className="mt-4 space-y-2"><p className="text-xs text-[var(--cxa-slate)]">نتائج التواصل المسجلة لحالات لم تعد ضمن القائمة الحالية.</p>{history.slice((hp-1)*PAGE_SIZE,hp*PAGE_SIZE).map(r=><article key={r.memberId+'|'+r.renewalDate} className="rounded-xl border border-[var(--cxa-line)] p-3 space-y-1"><div className="flex flex-wrap justify-between gap-2"><b className="text-sm">{db.members.find(m=>m.id===r.memberId)?.fullName??'عضو'}</b><span className={'rounded-full px-2 py-1 text-xs '+statusStyles[r.status]}>{statusLabels[r.status]}</span></div><p className="text-xs text-[var(--cxa-slate)]">دورة التجديد: {r.renewalDate} · آخر تحديث: {r.updatedAt.slice(0,10)}</p>{r.note&&<p className="text-xs whitespace-pre-wrap break-words">{r.note}</p>}</article>)}{historyPages>1&&<div className="flex items-center justify-between text-xs"><button disabled={hp===1} onClick={()=>setHistoryPage(hp-1)} className="p-2 disabled:opacity-40">السابق</button><span>{hp} / {historyPages}</span><button disabled={hp===historyPages} onClick={()=>setHistoryPage(hp+1)} className="p-2 disabled:opacity-40">التالي</button></div>}</div>}</section>}
 </div>;
}

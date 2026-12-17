import React,{useState} from 'react';
import {Mail,MessageCircle,Copy,ChevronDown} from 'lucide-react';
import type {FollowupCandidate} from '../services/renewalFollowup';
import {buildRenewalContactDraft,buildRenewalContactLinks,isDemoContact,DEMO_CONTACT_PHONE} from '../services/renewalContact';
import {useLammah} from '../context/LammahContext';

export function RenewalContactComposer({candidate}:{candidate:FollowupCandidate}){
 const {showToast}=useLammah();
 const draft=buildRenewalContactDraft(candidate);
 const demo=isDemoContact(candidate.member.email);
 const [message,setMessage]=useState(draft.message);
 const [preview,setPreview]=useState(false);
 const [email,setEmail]=useState(candidate.member.email);
 const [phone,setPhone]=useState(candidate.member.phone||(demo?DEMO_CONTACT_PHONE:''));
 const links=buildRenewalContactLinks(email,phone,draft.subject,message);
 const button='inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold';
 const enabled=button+' border-[var(--cxa-line)] bg-white text-[var(--cxa-indigo)]';
 const disabled=button+' border-[var(--cxa-line)] opacity-45 cursor-not-allowed';
 return <section className="rounded-xl border border-[var(--cxa-line)] bg-[var(--cxa-mist)]/25 p-3 space-y-3">
  <div className="flex items-center justify-between gap-2"><b className="text-sm text-[var(--cxa-indigo)]">التواصل الاستباقي</b><button type="button" aria-expanded={preview} onClick={()=>setPreview(v=>!v)} className="inline-flex items-center gap-1 text-xs font-bold text-[var(--cxa-indigo)]">الرسالة الجاهزة <ChevronDown className={'w-4 h-4 '+(preview?'rotate-180':'')}/></button></div>
  {preview&&<div className="space-y-2"><label className="block text-xs font-semibold">نص قابل للتعديل<textarea rows={6} maxLength={1500} value={message} onChange={e=>setMessage(e.target.value)} className="block w-full mt-1 rounded-lg border border-[var(--cxa-line)] bg-white p-3 text-sm text-[var(--cxa-ink)] leading-relaxed"/></label></div>}
  <div className="flex flex-wrap gap-2">
   {links.whatsapp?<a className={enabled} title={demo&&phone===DEMO_CONTACT_PHONE?"فتح واتساب برقم العرض":"فتح المحادثة"} href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle className="w-4 h-4 text-[#277B51]"/>واتساب</a>:<span className={disabled}><MessageCircle className="w-4 h-4"/>واتساب</span>}
   {links.email?<a className={enabled} title={isDemoContact(email)?"فتح مسودة بريد لعنوان العرض":"فتح مسودة البريد"} href={links.email}><Mail className="w-4 h-4"/>البريد الإلكتروني</a>:<span className={disabled}><Mail className="w-4 h-4"/>البريد الإلكتروني</span>}
   <button type="button" className={enabled} onClick={async()=>{try{await navigator.clipboard.writeText(message);showToast('تم نسخ الرسالة.')}catch{setPreview(true);showToast('يمكنك نسخ النص من الرسالة الجاهزة.','info')}}}><Copy className="w-4 h-4"/>نسخ الرسالة</button>
  </div>
  <details className="text-xs border-t border-[var(--cxa-line)] pt-2"><summary className="cursor-pointer text-[var(--cxa-slate)] font-semibold">تعديل جهة التواصل</summary><div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2"><label>البريد الإلكتروني<input dir="ltr" type="email" value={email} onChange={e=>setEmail(e.target.value)} className="block w-full rounded-lg border border-[var(--cxa-line)] bg-white p-2 mt-1"/></label><label>رقم الجوال<input dir="ltr" type="tel" value={phone} onChange={e=>setPhone(e.target.value)} className="block w-full rounded-lg border border-[var(--cxa-line)] bg-white p-2 mt-1" placeholder="+9665XXXXXXXX"/></label></div><p className="mt-2 text-[var(--cxa-slate)]">التعديل لهذه الرسالة فقط. {demo?'جهة الاتصال الأصلية مخصصة للعرض؛ استخدم جهة اتصال مصرحًا بها للإرسال الفعلي.':'راجع بيانات المستلم قبل الإرسال.'}</p><button type="button" className="mt-2 text-[var(--cxa-indigo)] font-semibold" onClick={()=>{setEmail(candidate.member.email);setPhone(candidate.member.phone||(demo?DEMO_CONTACT_PHONE:''))}}>استعادة بيانات العضو</button></details>
 </section>;
}

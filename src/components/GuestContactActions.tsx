import React from 'react';
import {Mail,Phone,CheckCircle2} from 'lucide-react';
import {getGuestContactAction,type GuestRegistration} from '../services/eventWorkflows';
export function GuestContactActions({guest,onContacted}:{guest:GuestRegistration;onContacted:()=>void}){
 if(!guest.interested||!guest.consent||!guest.contact)return null;
 const action=getGuestContactAction(guest);
 const base='inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold';
 return <div className="flex flex-wrap items-center gap-2">
  {action?<a className={base+' bg-[var(--cxa-indigo)] text-white'} href={action.href} title={action.channel==='email'?'فتح مسودة البريد للمستلم المسجل':'فتح الاتصال بالرقم المسجل'}>{action.channel==='email'?<Mail className="w-4 h-4"/>:<Phone className="w-4 h-4"/>}{action.channel==='email'?'التواصل بالبريد الإلكتروني':'اتصال بالزائر'}</a>:<span className="text-xs text-[var(--cxa-slate)]">جهة الاتصال غير متاحة للإرسال الفعلي.</span>}
  {guest.contacted?<span className={base+' bg-[var(--cxa-mist)]/50 text-[var(--cxa-indigo)]'}><CheckCircle2 className="w-4 h-4"/>تم توثيق التواصل</span>:<button type="button" disabled={!action} className={base+' border border-[var(--cxa-line)] text-[var(--cxa-indigo)] disabled:opacity-40'} onClick={onContacted}>توثيق التواصل</button>}
 </div>;
}

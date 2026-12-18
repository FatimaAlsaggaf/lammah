import React from 'react';
import {BellRing} from 'lucide-react';
import {RenewalFollowupPanel} from '../../components/RenewalFollowupPanel';
export function AdminFollowupPage(){
 return <div className="space-y-5 sm:space-y-6"><header className="flex items-start gap-3"><span className="grid w-11 h-11 shrink-0 place-items-center rounded-xl bg-[var(--cxa-mist)] text-[var(--cxa-indigo)]"><BellRing className="w-5 h-5"/></span><div><h2 className="text-xl sm:text-2xl font-bold text-[var(--cxa-ink-text)]">متابعة الأعضاء</h2><p className="mt-1 text-xs sm:text-sm text-[var(--cxa-slate)]">تواصل مبكر يساعد الجمعية على فهم تجربة العضو والاحتفاظ به.</p></div></header><RenewalFollowupPanel/></div>;
}

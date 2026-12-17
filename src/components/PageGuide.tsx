import React, { useEffect, useRef, useState } from 'react';
import { CircleHelp, X } from 'lucide-react';
import { useLammah } from '../context/LammahContext';

const member: Record<string,string> = {
 dashboard:'تابع هدفك، فرصك المقترحة، ورصيد مشاركتك في مكان واحد.',
 agent:'اسأل لمّاح عن العضوية والفرص المناسبة لك. راجع أي إجراء قبل تأكيده.',
 opportunities:'استكشف الفعاليات واختر ما يناسب أهدافك، ثم سجّل في الفرصة.',
 points:'تابع نقاط المشاركة المكتسبة بعد اعتماد الأنشطة، وترتيبك عند الموافقة على ظهوره.',
 notes:'أرسل إعجابًا أو اقتراحًا أو مشكلة إلى الإدارة مباشرة.',
 renewal:'قيّم استفادتك من العضوية وحدد نيتك للتجديد قبل موعد انتهائها.',
 profile:'استعرض محفظة عضويتك وحدّث أهدافك واهتماماتك.'
};
const admin: Record<string,string> = {
 overview:'تابع مؤشرات المشاركة والاحتياجات ومراجعة حالة رحلة الأعضاء.',
 proposals:'راجع المبادرات المقترحة، وعدّلها أو ارفضها أو اعتمد نشرها.',
 opportunities:'أنشئ الفعاليات، حدد إتاحتها للزوار، وراجع التسجيلات وجدول المحتوى.',
 gamification:'اعتمد الحضور واضبط قواعد النقاط والمشاركة.',
 feedback:'راجع ملاحظات الأعضاء وتقييمات الزوار وفرص التواصل معهم.',
 settings:'اضبط إعدادات رحلة العضوية ومواعيد التقييم.'
};
export function PageGuide() {
 const {role,memberRoute,adminRoute}=useLammah();
 const [open,setOpen]=useState(false);
 const ref=useRef<HTMLDivElement>(null);
 const route=role==='member'?memberRoute:adminRoute;
 useEffect(()=>setOpen(false),[role,route]);
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};const outside=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('keydown',close);document.addEventListener('pointerdown',outside);return()=>{document.removeEventListener('keydown',close);document.removeEventListener('pointerdown',outside)}},[open]);
 return <div ref={ref} className="relative">
 <button type="button" aria-label="دليل الصفحة" aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--cxa-line)] px-2.5 text-xs font-bold text-[var(--cxa-indigo)] hover:bg-[var(--cxa-mist)]"><CircleHelp className="h-4 w-4"/><span className="hidden sm:inline">دليل الصفحة</span></button>
 {open&&<div role="region" aria-label="دليل الصفحة" className="absolute left-0 top-full mt-2 w-[min(280px,80vw)] rounded-2xl border border-[var(--cxa-line)] bg-white p-4 shadow-xl z-50"><div className="flex items-center justify-between"><strong className="text-sm text-[var(--cxa-indigo)]">كيف تستخدم هذه الصفحة؟</strong><button aria-label="إغلاق الدليل" onClick={()=>setOpen(false)}><X className="h-4 w-4"/></button></div><p className="mt-2 text-sm leading-7">{(role==='member'?member:admin)[route]}</p></div>}
 </div>;
}

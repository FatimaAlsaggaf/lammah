import React from 'react';
import {motion,useReducedMotion} from 'motion/react';
import {ArrowLeft,Award,CalendarDays,Compass,Target,MessageSquare,UserRound,CheckCircle2} from 'lucide-react';
import {useLammah} from '../../context/LammahContext';
import {calculateMemberPoints,daysUntilRenewal,getMemberBadgeTier,isRenewalEvaluationDue,recommendOpportunitiesForMember} from '../../services/analytics';
import {displayDate} from '../../services/displayDate';
import {AnimatedCounter,LammahOrb} from '../../components/motion/LammahMotion';
import {DepthBars} from '../../components/DepthBars';
export function MemberDashboardPage(){
 const {db,activeMember,setMemberRoute,setOnboardingOpen,openOpportunityById}=useLammah();
 const reduce=useReducedMotion();
 const goals=db.memberGoals.filter(g=>g.memberId===activeMember.id);
 const focus=goals.find(g=>g.status==='in_progress')??goals.find(g=>g.status==='active')??goals[0];
 const points=calculateMemberPoints(db.pointsTransactions,activeMember.id);
 const tier=getMemberBadgeTier(points);
 const attendance=new Set(db.attendanceRecords.filter(a=>a.memberId===activeMember.id&&a.verified).map(a=>a.opportunityId));
 const registrations=db.registrations.filter(r=>r.memberId===activeMember.id&&r.status==='registered');
 const pending=new Set(registrations.filter(r=>!attendance.has(r.opportunityId)).map(r=>r.opportunityId));
 const rec=recommendOpportunitiesForMember(db,activeMember.id,db.opportunities.length).find(r=>!r.isRegistered&&!r.isAttendanceVerified);
 const due=isRenewalEvaluationDue(activeMember,db.settings.renewalPromptDaysBefore)&&!db.renewalFeedbacks.some(f=>f.memberId===activeMember.id);
 const left=daysUntilRenewal(activeMember.renewalDate);
 const name=activeMember.fullName.split(' ')[0];
 const enter=(i:number)=>({initial:reduce?false:{opacity:0,y:8},animate:{opacity:1,y:0},transition:{duration:.4,delay:i*.06}});
 const next=due?{label:'تقييم العضوية',title:left>0?'متبقي '+left+' يومًا على التجديد':left===0?'موعد التجديد اليوم':'راجع موعد تجديد عضويتك',detail:'شارك رأيك في تجربتك مع الجمعية.',action:'ابدأ التقييم',go:()=>setMemberRoute('renewal'),Icon:CalendarDays,tone:'gold'}:rec?{label:'فرصة تناسبك',title:rec.opportunity.title,detail:displayDate(rec.opportunity.date)+' · '+rec.opportunity.attendanceMode,action:'عرض الفعالية',go:()=>openOpportunityById(rec.opportunity.id),Icon:Compass,tone:'blue'}:!focus?{label:'خطوتك التالية',title:'حدد هدفك مع الجمعية',detail:'لتصلك فرص أقرب لاهتماماتك.',action:'إضافة هدف',go:()=>setOnboardingOpen(true),Icon:Target,tone:'blue'}:{label:'خطوتك التالية',title:'استكشف فرصًا جديدة',detail:'تابع الفعاليات والأنشطة المتاحة.',action:'عرض الفرص',go:()=>setMemberRoute('opportunities'),Icon:Compass,tone:'blue'};
 return <div className="lammah-journey space-y-4 sm:space-y-5">
 <motion.section {...enter(0)} className="journey-hero">
 <div className="min-w-0"><p className="text-xs font-semibold text-[#7774A2]">رحلتك مع الجمعية</p><h2 className="mt-1 text-xl sm:text-2xl font-bold text-[var(--cxa-indigo)]">أهلًا {name}!</h2><p className="mt-1 text-sm text-[var(--cxa-slate)]">اكتشف فرصًا جديدة وشارك في بناء تجربتك.</p></div>
 <div className="flex flex-wrap items-center gap-2"><button className="journey-primary" onClick={()=>setMemberRoute('opportunities')}>استكشف الفرص <ArrowLeft className="w-4 h-4"/></button><button className="journey-secondary" onClick={()=>setMemberRoute('agent')}><LammahOrb size="xs"/> اسأل لمّاح</button></div></motion.section>
 <motion.section {...enter(1)} className="journey-next" data-tone={next.tone}><div className="journey-icon"><next.Icon className="w-6 h-6"/></div><div className="flex-1 min-w-0"><p className="text-xs font-semibold text-[var(--cxa-slate)]">{next.label}</p><h3 className="mt-1 text-base font-bold leading-relaxed">{next.title}</h3><p className="mt-1 text-xs text-[var(--cxa-slate)]">{next.detail}</p></div><button className="journey-secondary" onClick={next.go}>{next.action}<ArrowLeft className="w-4 h-4"/></button></motion.section>
 <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-4">
 <motion.section {...enter(2)} className="journey-glass"><div className="flex items-center justify-between gap-2"><h3 className="font-bold">نشاطك مع الجمعية</h3><button className="journey-link" onClick={()=>setMemberRoute('points')}>نقاطي <ArrowLeft className="w-4 h-4"/></button></div>
 <DepthBars entries={[{label:'حضور معتمد',value:attendance.size,tone:'blue'},{label:'تسجيلات بانتظار الحضور',value:pending.size,tone:'gold'}]} label="حضور وتسجيلات العضو"/>
 <div className="journey-points flex items-center justify-between gap-3"><div><p className="text-xs text-[var(--cxa-slate)]">{tier.title}</p><p className="mt-1 text-xl font-bold text-[var(--cxa-indigo)]"><AnimatedCounter value={points}/> <span className="text-xs font-medium">نقطة</span></p></div><div className="flex-1 max-w-[160px]"><div className="h-2 rounded-full bg-[#E5E3F0] overflow-hidden"><motion.div initial={reduce?false:{width:0}} animate={{width:tier.progressToNextPercent+'%'}} transition={{duration:.8}} className="h-full rounded-full bg-gradient-to-l from-[#3D3D96] to-[#AAA4E2]"/></div><p className="mt-2 text-[11px] text-[var(--cxa-slate)]">{tier.nextTierPoints?'باقي '+tier.pointsRemaining+' نقطة للمستوى التالي':'أعلى مستوى تقديري'}</p></div></div></motion.section>
 <motion.section {...enter(3)} className="journey-glass flex flex-col gap-4"><div className="flex items-center gap-2"><span className="journey-icon !h-9 !w-9"><Target className="h-5 w-5"/></span><h3 className="font-bold">هدفك الحالي</h3></div><p className="text-sm leading-relaxed font-semibold break-words">{focus?.customDescription||focus?.title||'حدد هدفك المهني لتبدأ رحلتك.'}</p><button className="journey-link self-start" onClick={()=>setOnboardingOpen(true)}>{focus?'تعديل الهدف':'إضافة هدف'} <ArrowLeft className="w-4 h-4"/></button>
 <div className="border-t border-[var(--cxa-line)] pt-4 mt-auto flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs text-[var(--cxa-slate)]">عضوية {activeMember.membershipTier}</p><p className="text-sm mt-1 font-semibold">التجديد: {displayDate(activeMember.renewalDate)}</p></div><button className="journey-link" onClick={()=>setMemberRoute('profile')}>ملفي <ArrowLeft className="w-4 h-4"/></button></div></motion.section>
 </div>
 <motion.section {...enter(4)} className="journey-voice"><MessageSquare className="h-5 w-5 shrink-0 text-[#93657E]"/><div className="flex-1 min-w-0"><h3 className="text-sm font-bold">رأيك يصنع الفرق</h3><p className="text-xs mt-1 text-[var(--cxa-slate)]">شارك اقتراحك لتحسين تجربتك مع الجمعية.</p></div><button className="journey-link" onClick={()=>setMemberRoute('notes')}>شارك رأيك <ArrowLeft className="w-4 h-4"/></button></motion.section>
 </div>
}

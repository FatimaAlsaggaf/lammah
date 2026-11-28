import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Award, CalendarDays, ClipboardCheck, Send, Sparkles, Target } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { calculateMemberPoints, daysUntilRenewal, getMemberBadgeTier, isRenewalEvaluationDue, recommendOpportunitiesForMember } from '../../services/analytics';
import { OpportunityVisual } from '../../components/OpportunityVisual';
import { AnimatedCounter, LAMMAH_EASE, RadialRingProgress } from '../../components/motion/LammahMotion';

export function MemberDashboardPage() {
  const { db, activeMember, setMemberRoute, setOnboardingOpen, openOpportunityById, askAgentWithPrompt } = useLammah();
  const [quickAsk, setQuickAsk] = useState('');
  const goals = db.memberGoals.filter((goal) => goal.memberId === activeMember.id);
  const points = calculateMemberPoints(db.pointsTransactions, activeMember.id);
  const tier = getMemberBadgeTier(points);
  const recommendations = recommendOpportunitiesForMember(db, activeMember.id, 3);
  const registrations = db.registrations.filter((entry) => entry.memberId === activeMember.id && entry.status === 'registered');
  const attendances = db.attendanceRecords.filter((entry) => entry.memberId === activeMember.id && entry.verified).length;
  const renewalDue = isRenewalEvaluationDue(activeMember, db.settings.renewalPromptDaysBefore);
  const renewalSubmitted = db.renewalFeedbacks.some((entry) => entry.memberId === activeMember.id);
  const daysLeft = daysUntilRenewal(activeMember.renewalDate);
  const firstName = activeMember.fullName.split(' ')[0] ?? activeMember.fullName;

  const ask = (event: React.FormEvent) => {
    event.preventDefault();
    if (!quickAsk.trim()) {
      setMemberRoute('agent');
      return;
    }
    askAgentWithPrompt(quickAsk.trim());
    setQuickAsk('');
  };

  return (
    <div className="space-y-6 sm:space-y-7">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: LAMMAH_EASE }}
        className="relative isolate overflow-hidden rounded-[28px] border border-[#DFE5F4] bg-gradient-to-l from-white via-[#F8FAFF] to-[#FFF1E8] p-6 shadow-[0_16px_45px_-34px_rgba(39,55,117,.34)] dark:border-white/10 dark:bg-none dark:bg-[#242837] sm:p-8 lg:p-10"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-28 -z-10 h-72 w-72 rounded-full bg-[#DCE5FF]/65 blur-3xl dark:bg-[#384775]/35" />
        <p className="text-[12px] font-semibold text-[#3D56B2] dark:text-[#BDCBFF]">بوابة عضو الجمعية</p>
        <h2 className="mt-3 max-w-3xl text-[clamp(1.6rem,3vw,2.4rem)] font-bold leading-[1.45] tracking-tight text-[#1E2845] dark:text-[#FFFAF5]">
          أهلًا {firstName}، وش الخطوة الجاية في رحلتك؟
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-[1.9] text-[#59667D] dark:text-[#CDD5E5] sm:text-base">
          فرص تناسب أهدافك، ومساعد ذكي يفهم ما تبحث عنه.
        </p>
        <form onSubmit={ask} className="mt-6 flex max-w-2xl flex-col gap-2 rounded-2xl border border-[#DDE4F1] bg-white p-1.5 shadow-sm focus-within:border-[#8398EA] dark:border-white/15 dark:bg-[#303548] sm:flex-row">
          <input type="text" value={quickAsk} onChange={(event) => setQuickAsk(event.target.value)}
            aria-label="اكتب سؤالك لوكيل لمّاح" placeholder="اسأل لمّاح عن فرصة تناسب أهدافك..."
            className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-[14px] text-[#243452] outline-none placeholder:text-[#929DB1] dark:text-white dark:placeholder:text-[#AFB9CB]" />
          <button type="submit" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2038E2] px-5 text-[13px] font-semibold text-white hover:bg-[#182CC8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2038E2]">
            <Send className="h-4 w-4" /> اسأل لمّاح
          </button>
        </form>
        <button type="button" onClick={() => setMemberRoute('opportunities')} className="mt-4 inline-flex min-h-10 items-center gap-2 text-[13px] font-semibold text-[#2038E2] hover:text-[#162AB5] dark:text-[#A9BFFF]">
          استكشف الفرص والفعاليات <ArrowLeft className="h-4 w-4" />
        </button>
      </motion.section>

      <section aria-label="ملخص تقدم العضو" className="rounded-[24px] border border-[#E5E8F0] bg-white/85 p-5 shadow-[0_9px_35px_-30px_rgba(29,40,74,.3)] dark:border-white/10 dark:bg-[#262932] sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
          <div className="flex min-w-0 items-center gap-3.5 lg:w-[32%]">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#2038E2] dark:bg-[#343E5B] dark:text-[#AEC5FF]"><Award className="h-5 w-5" /></span>
            <div className="min-w-0">
              <p className="text-[12px] text-[#69758A] dark:text-[#ABB5C7]">مستواك الحالي (تجريبي)</p>
              <p className="truncate text-base font-bold text-[#1E2945] dark:text-[#FFFAF5]">{tier.title}</p>
              <p className="text-[12px] text-[#69758A] dark:text-[#ABB5C7]">
                {tier.nextTierPoints ? 'متبقي ' + tier.pointsRemaining + ' نقطة للمستوى التالي' : 'وصلت لأعلى مستوى تقديري'}
              </p>
            </div>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-y-5 sm:grid-cols-4 sm:gap-3">
            {[
              { label: 'نقطة', value: points },
              { label: 'أهداف نشطة', value: goals.length },
              { label: 'تسجيلات فعّالة', value: registrations.length },
              { label: 'حضور معتمد', value: attendances },
            ].map((stat) => (
              <div key={stat.label} className="border-r border-[#E8ECF5] pr-4 first:border-r-0 first:pr-0 dark:border-white/10">
                <p className="text-[23px] font-bold tabular-nums text-[#2538B9] dark:text-[#B3C5FF]"><AnimatedCounter value={stat.value} /></p>
                <p className="mt-1 text-[12px] text-[#69758A] dark:text-[#B8C2D2]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {renewalDue && !renewalSubmitted && (
        <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[#F4D8C7] bg-[#FFF4EA] px-5 py-4 dark:border-[#7E5140] dark:bg-[#352C2A] sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ClipboardCheck className="mt-1 h-5 w-5 shrink-0 text-[#D45C2B]" />
            <div>
              <h3 className="text-sm font-bold text-[#713F2E] dark:text-[#FFE6D0]">
                اقترب موعد تجديد عضويتك {daysLeft > 0 ? '(بعد ' + daysLeft + ' يومًا)' : ''}
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[#846251] dark:text-[#E6C4B5]">شارك تقييمك لتساعد الجمعية على تحسين تجربتك القادمة.</p>
            </div>
          </div>
          <button type="button" onClick={() => setMemberRoute('renewal')} className="min-h-10 shrink-0 rounded-xl bg-[#BF5125] px-4 text-[13px] font-semibold text-white hover:bg-[#A8451E]">تقييم التجديد</button>
        </section>
      )}

      <section aria-labelledby="recommended-opportunities" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#3E56B8] dark:text-[#A8BEFF]"><Sparkles className="h-4 w-4" /> ترشيحات مخصصة لأهدافك</p>
            <h3 id="recommended-opportunities" className="mt-1 text-lg font-bold text-[#1E2945] dark:text-white sm:text-xl">فرص قد تهمك</h3>
          </div>
          <button type="button" onClick={() => setMemberRoute('opportunities')} className="inline-flex min-h-10 items-center gap-1.5 text-[13px] font-semibold text-[#2038E2] dark:text-[#A8BEFF]">
            جميع الفرص <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
        {recommendations.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E8F0] bg-white p-8 text-center text-sm text-[#68768A] dark:border-white/10 dark:bg-[#262932] dark:text-[#CCD4E4]">حدّث أهدافك لتحصل على ترشيحات مناسبة لاهتماماتك.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recommendations.map((rec) => (
              <article key={rec.opportunity.id} className="group flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#E5E8F0] bg-white shadow-[0_8px_30px_-28px_rgba(32,45,88,.4)] transition-all hover:border-[#B3C2F5] dark:border-white/10 dark:bg-[#262932]">
                <div className="relative h-36 overflow-hidden bg-[#E9EDF6] sm:h-40">
                  <OpportunityVisual variant={rec.opportunity.imageVariant} alt={rec.opportunity.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  <span className="absolute right-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#243758] shadow-sm backdrop-blur-sm">
                    {rec.isAttendanceVerified ? 'حضور معتمد' : rec.isRegistered ? 'مسجّل' : rec.opportunity.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-1.5 text-[12px] text-[#718097] dark:text-[#ACB9CC]">
                    <CalendarDays className="h-3.5 w-3.5" /><span className="tabular-nums">{rec.opportunity.date}</span><span>·</span>{rec.opportunity.attendanceMode}
                  </p>
                  <h4 className="mt-2 line-clamp-2 text-[15px] font-bold leading-[1.65] text-[#1E2945] dark:text-white">{rec.opportunity.title}</h4>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#66748A] dark:text-[#BAC5D8]">{rec.reasons.join('، ')}</p>
                  <button type="button" onClick={() => openOpportunityById(rec.opportunity.id)} className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-4 text-[13px] font-semibold text-[#2038E2] hover:text-[#162AB5] dark:text-[#A7BEFF]">
                    عرض التفاصيل <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="active-goals-title" className="rounded-[24px] border border-[#E5E8F0] bg-white/85 p-5 dark:border-white/10 dark:bg-[#262932] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#2038E2] dark:bg-[#344064] dark:text-[#ADC2FF]"><Target className="h-5 w-5" /></span>
            <div>
              <h3 id="active-goals-title" className="text-[15px] font-bold text-[#1F2D4A] dark:text-white">أهدافك الحالية</h3>
              <p className="text-[12px] text-[#728097] dark:text-[#B1BBD0]">تقدمك مع مشاركاتك المعتمدة</p>
            </div>
          </div>
          <button type="button" onClick={() => setOnboardingOpen(true)} className="min-h-10 text-[13px] font-semibold text-[#2038E2] dark:text-[#ADC4FF]">
            {goals.length ? 'تعديل الأهداف' : 'إضافة أهداف'}
          </button>
        </div>
        {goals.length === 0 ? (
          <p className="mt-5 rounded-xl bg-[#F6F8FF] p-4 text-[13px] text-[#66748A] dark:bg-white/5 dark:text-[#CBD3E3]">أضف أهدافك حتى تصير الترشيحات أقرب لاهتماماتك.</p>
        ) : (
          <ul className="mt-4 divide-y divide-[#E9EDF5] dark:divide-white/10">
            {goals.map((goal) => (
              <li key={goal.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#26334F] dark:text-white">{goal.title}</p>
                  {goal.topics.length > 0 && <p className="mt-1 line-clamp-1 text-[12px] text-[#7B8799] dark:text-[#B3C0D4]">{goal.topics.join(' · ')}</p>}
                </div>
                <RadialRingProgress percent={goal.progressPercent} size={48} strokeWidth={4} gradientId={'dashboard-goal-' + goal.id}
                  fromColor="#2038E2" toColor="#7196FF" label={String(goal.progressPercent) + '%'}
                  labelClassName="text-[11px] font-bold text-[#26334F] dark:text-white" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

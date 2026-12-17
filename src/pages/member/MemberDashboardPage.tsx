import { displayDate, displayDateTime } from '../../services/displayDate';
import { relatedAttendanceCount } from '../../services/eventWorkflows';
import { ParticipationLeaderboard } from '../../components/ParticipationLeaderboard';
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Award, CalendarDays, ClipboardCheck, Send, Sparkles, Target, UserRound } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { calculateMemberPoints, daysUntilRenewal, getMemberBadgeTier, getParticipationLeaderboard, isRenewalEvaluationDue, recommendOpportunitiesForMember } from '../../services/analytics';
import { OpportunityVisual } from '../../components/OpportunityVisual';
import { OFFICIAL_MEMBERSHIP_PLANS } from '../../services/associationKnowledge';
import { AnimatedCounter, LAMMAH_EASE, RadialRingProgress, BrandLight } from '../../components/motion/LammahMotion';

export function MemberDashboardPage() {
  const { db, activeMember, setMemberRoute, setOnboardingOpen, openOpportunityById, askAgentWithPrompt, setLeaderboardVisibility } = useLammah();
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
  const activePlan = OFFICIAL_MEMBERSHIP_PLANS.find(plan => plan.name === activeMember.membershipTier);
  const focusGoal = goals.find(goal => goal.status === 'in_progress') ?? goals.find(goal => goal.status === 'active') ?? goals[0];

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
    <div className="space-y-4 sm:space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: LAMMAH_EASE }}
        className="lammah-member-hero relative isolate overflow-hidden rounded-[24px] p-4 sm:px-6 sm:py-4"
      >
        <BrandLight light/><div className="relative">
        <p className="text-[12px] font-semibold text-[var(--cxa-indigo)]">بوابة عضو الجمعية</p>
        <h2 className="mt-1 max-w-3xl text-[clamp(1.25rem,2vw,1.75rem)] font-bold leading-[1.45] tracking-tight text-[var(--cxa-ink)]">
          أهلًا {firstName}، وش الخطوة الجاية في رحلتك؟
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--cxa-slate)] sm:text-base">
          فرص تناسب أهدافك، ومساعد ذكي يفهم ما تبحث عنه.
        </p>
        <form onSubmit={ask} className="mt-3 flex max-w-2xl flex-col gap-2 rounded-[var(--cxa-radius-md)] border border-[var(--cxa-line)] bg-white p-1.5 shadow-sm focus-within:border-[var(--cxa-indigo)] dark:border-white/15 dark:bg-[var(--cxa-ink)] sm:flex-row">
          <input type="text" value={quickAsk} onChange={(event) => setQuickAsk(event.target.value)}
            aria-label="اكتب سؤالك لوكيل لمّاح" placeholder="اسأل لمّاح عن فرصة تناسب أهدافك..."
            className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-[14px] text-[var(--cxa-indigo)] outline-none placeholder:text-[var(--cxa-indigo)] dark:text-white dark:placeholder:text-[var(--cxa-lavender)]" />
          <button type="submit" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] px-5 text-[13px] font-semibold text-white hover:bg-[var(--cxa-indigo)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cxa-indigo)]">
            <Send className="h-4 w-4" /> اسأل لمّاح
          </button>
        </form>
        <button type="button" onClick={() => setMemberRoute('opportunities')} className="mt-1 inline-flex min-h-9 items-center gap-2 text-[13px] font-semibold text-[var(--cxa-indigo)]">
          استكشف الفرص والفعاليات <ArrowLeft className="h-4 w-4" />
        </button>
        </div>
      </motion.section>

      <section aria-labelledby="current-membership-title"
        className="lammah-insight-card relative overflow-hidden rounded-[24px] p-4 sm:px-5 sm:py-4">
        <div aria-hidden="true" className="pointer-events-none absolute -left-12 -top-20 h-48 w-48 rounded-full bg-[var(--cxa-indigo-soft)]/60 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--cxa-slate)]">
            <UserRound className="h-4 w-4 text-[var(--cxa-indigo)]" aria-hidden="true" />
            <span>حسابك النشط</span>
          </div>
          <button type="button" onClick={() => setMemberRoute('profile')}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--cxa-indigo)]/20 bg-[var(--cxa-mist)]/45 px-4 text-xs font-bold text-[var(--cxa-indigo)] hover:bg-[var(--cxa-mist)]">
            ملفي ومزايا عضويتي <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
        <div className="relative mt-2 grid gap-3 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] sm:gap-5">
          <div className="min-w-0">
            <h3 id="current-membership-title" className="truncate text-xl font-extrabold text-[var(--cxa-ink-text)]">{activeMember.fullName}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7D9BE] px-3 py-1.5 text-xs font-bold text-[#644719]">
                <Award className="h-3.5 w-3.5" aria-hidden="true" /> عضوية {activeMember.membershipTier}
              </span>
            </div>
            {activePlan && (
              <p className="mt-3 text-xs leading-relaxed text-[var(--cxa-slate)]">
                من مزايا الفئة: {activePlan.perks.slice(0, 2).join(' · ')}
              </p>
            )}
          </div>
          <div className="flex flex-col justify-center gap-2 rounded-[var(--cxa-radius-md)] bg-[#F4EFE6] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--cxa-indigo)]">
              <Target className="h-4 w-4" aria-hidden="true" /> هدفك الحالي
            </div>
            <p className="text-sm font-bold leading-relaxed text-[var(--cxa-ink-text)]">
              {focusGoal?.customDescription || focusGoal?.title || 'لم تحددي هدفًا بعد'}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--cxa-slate)]">
              <span>تاريخ التجديد المسجل: <strong className="tabular-nums text-[var(--cxa-ink-text)]">{displayDate(activeMember.renewalDate)}</strong></span>
              <button type="button" onClick={() => setOnboardingOpen(true)}
                className="min-h-9 font-semibold text-[var(--cxa-indigo)] underline underline-offset-4">
                {focusGoal ? 'تعديل الهدف' : 'إضافة هدف'}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="ملخص تقدم العضو" className="lammah-insight-card rounded-[24px] p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
          <div className="flex min-w-0 items-center gap-3.5 lg:w-[32%]">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--cxa-radius-md)] bg-[var(--cxa-surface)] text-[var(--cxa-indigo)] dark:bg-[var(--cxa-ink)] dark:text-[var(--cxa-lavender)]"><Award className="h-5 w-5" /></span>
            <div className="min-w-0">
              <p className="text-[12px] text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">مستوى مشاركتك</p>
              <p className="truncate text-base font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-white)]">{tier.title}</p>
              <p className="text-[12px] text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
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
              <div key={stat.label} className="lammah-member-stat rounded-xl p-3">
                <p className="text-[23px] font-bold tabular-nums text-[var(--cxa-ink)]"><AnimatedCounter value={stat.value} /></p>
                <p className="mt-1 text-[12px] text-[var(--cxa-slate)]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {renewalDue && !renewalSubmitted && (
        <motion.section initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="lammah-renewal-card flex flex-col justify-between gap-4 rounded-[22px] px-5 py-5 sm:flex-row sm:items-center">
 <div className="flex items-center gap-4 min-w-0"><span className="lammah-renewal-icon grid h-14 w-14 shrink-0 place-items-center rounded-2xl"><CalendarDays className="h-6 w-6"/></span><div className="min-w-0"><p className="text-xs font-semibold text-[#765727]">تجديد العضوية · {displayDate(activeMember.renewalDate)}</p><h3 className="mt-1 text-base font-bold text-[#49361B]">{daysLeft>0?'متبقي '+daysLeft+' يومًا على التجديد':daysLeft===0?'موعد تجديد عضويتك اليوم':'حان موعد مراجعة تجديد عضويتك'}</h3><p className="mt-1 text-xs leading-relaxed text-[#765727]">شاركنا تقييم تجربتك لنطوّر مشاركتك القادمة.</p></div></div>
 <button type="button" onClick={()=>setMemberRoute('renewal')} className="lammah-gold-button min-h-11 shrink-0 rounded-xl px-5 text-sm font-bold flex items-center justify-center gap-2">تقييم التجديد <ArrowLeft className="h-4 w-4"/></button>
 </motion.section>
      )}

      <ParticipationLeaderboard db={db} activeMemberId={activeMember.id} onVisibilityChange={setLeaderboardVisibility} />

      <section aria-labelledby="recommended-opportunities" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]"><Sparkles className="h-4 w-4" /> ترشيحات مخصصة لأهدافك</p>
            <h3 id="recommended-opportunities" className="mt-1 text-lg font-bold text-[var(--cxa-indigo)] dark:text-white sm:text-xl">فرص قد تهمك</h3>
          </div>
          <button type="button" onClick={() => setMemberRoute('opportunities')} className="inline-flex min-h-10 items-center gap-1.5 text-[13px] font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
            جميع الفرص <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
        {recommendations.length === 0 ? (
          <div className="rounded-[var(--cxa-radius-md)] border border-[var(--cxa-line)] bg-white p-8 text-center text-sm text-[var(--cxa-indigo)] dark:border-white/10 dark:bg-[var(--cxa-ink)] dark:text-[var(--cxa-lavender)]">حدّث أهدافك لتحصل على ترشيحات مناسبة لاهتماماتك.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recommendations.map((rec) => (
              <article key={rec.opportunity.id} className="group flex min-w-0 flex-col overflow-hidden rounded-[var(--cxa-radius-lg)] border border-[var(--cxa-line)] bg-white shadow-[0_8px_30px_-28px_rgba(32,45,88,.4)] transition-all hover:border-[var(--cxa-indigo)] dark:border-white/10 dark:bg-[var(--cxa-ink)]">
                <div className="relative h-36 overflow-hidden bg-[var(--cxa-surface)] sm:h-40">
                  <OpportunityVisual variant={rec.opportunity.imageVariant} alt={rec.opportunity.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  <span className="absolute right-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[var(--cxa-indigo)] shadow-sm backdrop-blur-sm">
                    {rec.isAttendanceVerified ? 'حضور معتمد' : rec.isRegistered ? 'مسجّل' : rec.opportunity.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-1.5 text-[12px] text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                    <CalendarDays className="h-3.5 w-3.5" /><span className="tabular-nums">{displayDate(rec.opportunity.date)}</span><span>·</span>{rec.opportunity.attendanceMode}
                  </p>
                  <h4 className="mt-2 line-clamp-2 text-[15px] font-bold leading-[1.65] text-[var(--cxa-indigo)] dark:text-white">{rec.opportunity.title}</h4>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">{rec.reasons.join('، ')}</p>
                  <button type="button" onClick={() => openOpportunityById(rec.opportunity.id)} className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-4 text-[13px] font-semibold text-[var(--cxa-indigo)] hover:text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                    عرض التفاصيل <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="active-goals-title" className="rounded-[var(--cxa-radius-lg)] border border-[var(--cxa-line)] bg-white/85 p-5 dark:border-white/10 dark:bg-[var(--cxa-ink)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-surface)] text-[var(--cxa-indigo)] dark:bg-[var(--cxa-ink)] dark:text-[var(--cxa-lavender)]"><Target className="h-5 w-5" /></span>
            <div>
              <h3 id="active-goals-title" className="text-[15px] font-bold text-[var(--cxa-indigo)] dark:text-white">أهدافك الحالية</h3>
              <p className="text-[12px] text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">مشاركات مرتبطة بأهدافك</p>
            </div>
          </div>
          <button type="button" onClick={() => setOnboardingOpen(true)} className="min-h-10 text-[13px] font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
            {goals.length ? 'تعديل الأهداف' : 'إضافة أهداف'}
          </button>
        </div>
        {goals.length === 0 ? (
          <p className="mt-5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-paper)] p-4 text-[13px] text-[var(--cxa-indigo)] dark:bg-white/5 dark:text-[var(--cxa-lavender)]">أضف أهدافك حتى تصير الترشيحات أقرب لاهتماماتك.</p>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--cxa-slate)] dark:divide-white/10">
            {goals.map((goal) => (
              <li key={goal.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[var(--cxa-indigo)] dark:text-white">{goal.title}</p>
                  {goal.topics.length > 0 && <p className="mt-1 line-clamp-1 text-[12px] text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">{goal.topics.join(' · ')}</p>}
                </div>
                <div className="shrink-0 text-left"><p className="text-lg font-bold tabular-nums text-[var(--cxa-indigo)]">{relatedAttendanceCount(db,goal)}</p><p className="text-[11px] text-[var(--cxa-slate)]">مشاركات مرتبطة</p></div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

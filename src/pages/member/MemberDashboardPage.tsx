import { displayDate } from '../../services/displayDate';
import { ParticipationLeaderboard } from '../../components/ParticipationLeaderboard';
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Award, Bell, CalendarDays, Send, Sparkles, Target, UserRound } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { daysUntilRenewal, isRenewalEvaluationDue, recommendOpportunitiesForMember } from '../../services/analytics';
import { OpportunityVisual } from '../../components/OpportunityVisual';
import { LAMMAH_EASE, BrandLight } from '../../components/motion/LammahMotion';

export function MemberDashboardPage() {
  const { db, activeMember, setMemberRoute, setOnboardingOpen, openOpportunityById, askAgentWithPrompt, setLeaderboardVisibility } = useLammah();
  const [quickAsk, setQuickAsk] = useState('');
  const goals = db.memberGoals.filter((goal) => goal.memberId === activeMember.id);
  const recommendations = recommendOpportunitiesForMember(db, activeMember.id, 3);
  const publishedInterestUpdates = db.opportunities.filter(opp =>
    opp.status === 'published' && opp.date >= new Date().toISOString().slice(0, 10) &&
    db.initiativeProposals.some(proposal =>
      (proposal.id === opp.sourceProposalId || proposal.publishedOpportunityId === opp.id) &&
      proposal.interestedMemberIds.includes(activeMember.id)
    ) && !db.registrations.some(reg => reg.memberId === activeMember.id && reg.opportunityId === opp.id && reg.status === 'registered')
  );
  const renewalDue = isRenewalEvaluationDue(activeMember, db.settings.renewalPromptDaysBefore);
  const renewalSubmitted = db.renewalFeedbacks.some((entry) => entry.memberId === activeMember.id);
  const daysLeft = daysUntilRenewal(activeMember.renewalDate);
  const firstName = activeMember.fullName.split(' ')[0] ?? activeMember.fullName;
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

      <section aria-label="هدفك الحالي" className="lammah-insight-card flex flex-wrap sm:flex-nowrap items-center gap-3 rounded-2xl px-4 py-3">
        <span className="lammah-goal-target shrink-0" aria-hidden="true"><svg viewBox="0 0 64 64" width="52" height="52" fill="none"><circle cx="30" cy="34" r="23" fill="#F0EEF9" stroke="#CBC6E9" strokeWidth="1.5"/><circle cx="30" cy="34" r="15" stroke="#7772BB" strokeWidth="2"/><circle cx="30" cy="34" r="6" fill="#3D3D96"/><g className="lammah-goal-arrow"><path d="M30 34 54 10" stroke="#98702D" strokeWidth="3" strokeLinecap="round"/><path d="m46 18 2-10 8-4-1 9-9 5Z" fill="#C5A36B"/><path d="m30 34 2-8 6 6-8 2Z" fill="#98702D"/></g></svg></span>
        <div className="min-w-0 flex-1"><p className="text-xs font-medium text-[var(--cxa-slate)]">هدفك الحالي</p><p className="mt-1 text-sm font-bold leading-relaxed break-words">{focusGoal?.customDescription || focusGoal?.title || 'حدد هدفك مع الجمعية'}</p></div>
        <button type="button" onClick={()=>setOnboardingOpen(true)} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--cxa-mist)] px-3 text-xs font-bold text-[var(--cxa-indigo)]">{focusGoal?'تعديل الهدف':'إضافة هدف'} <ArrowLeft className="h-4 w-4"/></button>
      </section>

      {renewalDue && !renewalSubmitted && (
        <motion.section initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="lammah-renewal-card flex flex-col justify-between gap-4 rounded-[22px] px-5 py-5 sm:flex-row sm:items-center">
 <div className="flex items-center gap-4 min-w-0"><span className="lammah-renewal-icon grid h-14 w-14 shrink-0 place-items-center rounded-2xl"><CalendarDays className="h-6 w-6"/></span><div className="min-w-0"><p className="text-xs font-semibold text-[#765727]">تجديد العضوية · {displayDate(activeMember.renewalDate)}</p><h3 className="mt-1 text-base font-bold text-[#49361B]">{daysLeft>0?'متبقي '+daysLeft+' يومًا على التجديد':daysLeft===0?'موعد تجديد عضويتك اليوم':'حان موعد مراجعة تجديد عضويتك'}</h3><p className="mt-1 text-xs leading-relaxed text-[#765727]">شاركنا تقييم تجربتك لنطوّر مشاركتك القادمة.</p></div></div>
 <button type="button" onClick={()=>setMemberRoute('renewal')} className="lammah-gold-button min-h-11 shrink-0 rounded-xl px-5 text-sm font-bold flex items-center justify-center gap-2">تقييم التجديد <ArrowLeft className="h-4 w-4"/></button>
 </motion.section>
      )}



      {publishedInterestUpdates.length > 0 && (
        <section aria-label="مستجدات اهتماماتك" className="rounded-2xl border border-[var(--cxa-line)] bg-[var(--cxa-mist)] px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-bold text-[var(--cxa-indigo)]"><Bell className="h-4 w-4" /> مستجدات اهتماماتك</p>
          {publishedInterestUpdates.map(opp => (
            <div key={opp.id} className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm leading-relaxed text-[var(--cxa-indigo)]">تم نشر مبادرة تناسب اهتماماتك: {opp.title}</p>
              <button type="button" onClick={() => openOpportunityById(opp.id)} className="min-h-10 text-xs font-bold text-[var(--cxa-indigo)]">عرض التفاصيل <ArrowLeft className="inline h-4 w-4" /></button>
            </div>
          ))}
        </section>
      )}
      <section aria-labelledby="recommended-opportunities" className="space-y-3">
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
                <div className="relative h-28 overflow-hidden bg-[var(--cxa-surface)] sm:h-32">
                  <OpportunityVisual variant={rec.opportunity.imageVariant} alt={rec.opportunity.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  <span className="absolute right-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[var(--cxa-indigo)] shadow-sm backdrop-blur-sm">
                    {rec.isAttendanceVerified ? 'حضور معتمد' : rec.isRegistered ? 'مسجّل' : rec.opportunity.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="flex items-center gap-1.5 text-[12px] text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                    <CalendarDays className="h-3.5 w-3.5" /><span className="tabular-nums">{displayDate(rec.opportunity.date)}</span><span>·</span>{rec.opportunity.attendanceMode}
                  </p>
                  <h4 className="mt-2 line-clamp-2 text-[15px] font-bold leading-[1.65] text-[var(--cxa-indigo)] dark:text-white">{rec.opportunity.title}</h4>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">{rec.reasons.join('، ')}</p>
                  <button type="button" onClick={() => openOpportunityById(rec.opportunity.id)} className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-2 text-[13px] font-semibold text-[var(--cxa-indigo)] hover:text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                    عرض التفاصيل <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>


      <ParticipationLeaderboard db={db} activeMemberId={activeMember.id} onVisibilityChange={setLeaderboardVisibility} />
    </div>
  );
}

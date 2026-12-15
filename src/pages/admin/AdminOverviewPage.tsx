import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CalendarDays,
  Lightbulb,
  Sparkles,
  StickyNote,
} from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { AgentActivityLog } from '../../components/AgentActivityLog';
import { computeAdminMetrics } from '../../services/analytics';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  ArchitecturalGridPattern,
  LAMMAH_EASE,
  LammahOrb,
  RadialRingProgress,
} from '../../components/motion/LammahMotion';

export function AdminOverviewPage() {
  const { db, setAdminRoute } = useLammah();
  const metrics = useMemo(() => computeAdminMetrics(db), [db]);

  const maxInterestCount = Math.max(
    1,
    ...metrics.topInterests.map((item) => item.memberCount)
  );

  const topUnmetNeed = metrics.unmetNeeds[0];
  const pendingProposals = db.initiativeProposals.filter(
    (p) => p.status === 'new' || p.status === 'under_review'
  );
  const featuredProposal = pendingProposals[0] ?? db.initiativeProposals[0];

  return (
    <div className="space-y-7 sm:space-y-8">
      {/* Executive AI Intelligence Command Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: LAMMAH_EASE }}
        className="lammah-hero-surface rounded-[var(--cxa-radius-lg)] relative overflow-hidden text-[var(--cxa-white)] shadow-xl shadow-[var(--cxa-ink-text)]/15"
      >
        <ArchitecturalGridPattern />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-20 w-80 h-80 rounded-full bg-[var(--cxa-indigo)]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-10 w-72 h-72 rounded-full bg-[var(--cxa-indigo)]/18 blur-3xl"
        />

        <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <LammahOrb state="idle" size="lg" />
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--cxa-gold)] tracking-wide">
                مركز ذكاء الأعضاء · لوحة قيادة إدارة الجمعية
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--cxa-white)] leading-snug text-balance">
                {topUnmetNeed
                  ? `فجوة احتياج نشطة في "${topUnmetNeed.topic}" لدى ${topUnmetNeed.memberCount} أعضاء`
                  : 'نظرة تنفيذية حية على رحلة الأعضاء وتغطية الفعاليات'}
              </h2>
              <p className="text-sm text-[var(--cxa-lavender)] leading-relaxed">
                {topUnmetNeed
                  ? `يرصد وكيل لمّاح ${metrics.unmetNeedsCount} احتياجات مشتركة غير مغطاة بفعاليات منشورة، مع ${pendingProposals.length} مقترحات مبادرات جاهزة لمراجعة واعتماد الإدارة.`
                  : 'جميع الاهتمامات المشتركة الحالية مغطاة بفعاليات منشورة مع متابعة مستمرة لمؤشرات المشاركة.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setAdminRoute('proposals')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold shadow-md shadow-[var(--cxa-ink-text)]/30 transition-all whitespace-nowrap"
            >
              <Lightbulb className="w-4 h-4" />
              <span>مراجعة المقترحات ({pendingProposals.length})</span>
            </motion.button>
            <button
              type="button"
              onClick={() => setAdminRoute('opportunities')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-paper)]/10 border border-[var(--cxa-gold)]/20 text-[var(--cxa-white)] text-sm font-medium hover:bg-[var(--cxa-paper)]/15 transition-colors whitespace-nowrap"
            >
              <CalendarDays className="w-4 h-4" />
              <span>إدارة الفعاليات</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Unified Architectural 4-Column Hairline KPI Bar */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.05, ease: LAMMAH_EASE }}
        className="lammah-card rounded-[var(--cxa-radius-lg)] overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-[var(--cxa-ink-text)]/10 dark:divide-[var(--cxa-gold)]/12"
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
            إجمالي الأعضاء التجريبيين
          </p>
          <p className="text-3xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-2">
            <AnimatedCounter value={metrics.totalMembers} />
          </p>
          <p className="text-xs text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] mt-1.5 font-medium tabular-nums">
            +{metrics.newMembersCount} أعضاء جدد هذا الشهر
          </p>
        </div>

        <div className="p-5 sm:p-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
              المشاركة والاعتماد
            </p>
            <p className="text-3xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-2">
              <AnimatedCounter value={metrics.activeRegistrationsCount} />
            </p>
            <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-1.5 tabular-nums">
              حضور معتمد: {metrics.verifiedAttendancesCount}
            </p>
          </div>
          <RadialRingProgress
            percent={metrics.participationRatePercent}
            size={58}
            strokeWidth={5}
            gradientId="adminParticipationRing"
            fromColor="var(--cxa-indigo)"
            toColor="var(--cxa-indigo)"
            label={`${metrics.participationRatePercent}%`}
            labelClassName="text-[11px] font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]"
          />
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
            الاحتياجات غير الملباة
          </p>
          <p className="text-3xl font-bold text-[var(--cxa-amber-text)] mt-2">
            <AnimatedCounter value={metrics.unmetNeedsCount} />
          </p>
          <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-1.5 tabular-nums">
            بانتظار الاعتماد: {pendingProposals.length} مقترحات
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
            متوسط رضا التجديد
          </p>
          <p className="text-3xl font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] mt-2">
            {metrics.renewalSummary.totalResponses > 0 ? (
              <AnimatedCounter
                value={metrics.renewalSummary.averageSatisfaction}
                decimals={1}
                suffix="/5"
              />
            ) : (
              '—'
            )}
          </p>
          <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-1.5 tabular-nums">
            {metrics.renewalSummary.totalResponses} استجابات · نية إيجابية:{' '}
            {metrics.renewalSummary.definitelyOrLikelyRenew}
          </p>
        </div>
      </motion.section>

      {/* Primary Intelligence Grid: Demand vs Coverage + Actionable AI Proposal Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Demand vs Event Coverage Chart */}
        <section className="lg:col-span-7 lammah-card rounded-[var(--cxa-radius-lg)] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                تحليل الطلب مقابل تغطية الفعاليات
              </h3>
              <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-0.5">
                عدد الأعضاء المهتمين بكل مجال مقارنة بعدد الفرص المنشورة حاليًا
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[var(--cxa-indigo)]" />
                <span>فجوة احتياج</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[var(--cxa-indigo)]" />
                <span>مغطى بفرص</span>
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {metrics.topInterests.map((cluster) => {
              const widthPct = Math.round((cluster.memberCount / maxInterestCount) * 100);
              return (
                <div key={cluster.topic} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] truncate">
                      {cluster.topic}
                    </span>
                    <span className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] whitespace-nowrap tabular-nums">
                      {cluster.memberCount} أعضاء ·{' '}
                      <span
                        className={
                          cluster.isUnmetGap
                            ? 'text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] font-semibold'
                            : 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] font-medium'
                        }
                      >
                        {cluster.matchingPublishedOpportunities === 0
                          ? 'فجوة غير مغطاة'
                          : `${cluster.matchingPublishedOpportunities} فرص منشورة`}
                      </span>
                    </span>
                  </div>
                  <AnimatedProgressBar
                    percent={widthPct}
                    heightClass="h-2.5"
                    trackClass="bg-[var(--cxa-mist)]/55 dark:bg-[var(--cxa-ink)]"
                    fillClass={
                      cluster.isUnmetGap
                        ? 'bg-[var(--cxa-indigo)]'
                        : 'bg-gradient-to-l from-[var(--cxa-indigo)] to-[var(--cxa-indigo)]'
                    }
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Actionable AI Proposal Spotlight + Pipeline Status */}
        <section className="lg:col-span-5 lammah-card rounded-[var(--cxa-radius-lg)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--cxa-amber-text)]" />
                <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                  أبرز مقترح جاهز للقرار
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAdminRoute('proposals')}
                className="text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-lavender)] dark:hover:text-[var(--cxa-gold)] inline-flex items-center gap-1"
              >
                <span>كل المقترحات</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            {featuredProposal ? (
              <div className="rounded-[var(--cxa-radius-md)] bg-[var(--cxa-surface)]/65 dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/14 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                    {featuredProposal.suggestedTopicKey}
                  </span>
                  <span className="font-mono font-bold text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] tabular-nums">
                    {featuredProposal.interestedMemberCount} أعضاء مهتمون
                  </span>
                </div>
                <p className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] leading-snug">
                  {featuredProposal.title}
                </p>
                <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] line-clamp-2 leading-relaxed">
                  {featuredProposal.rationale}
                </p>
                <button
                  type="button"
                  onClick={() => setAdminRoute('proposals')}
                  className="w-full py-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-xs font-semibold transition-colors"
                >
                  فتح بطاقة الاعتماد والنشر
                </button>
              </div>
            ) : (
              <p className="text-sm text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
                لا توجد مقترحات مسجلة بعد.
              </p>
            )}

            {/* Unmet Gaps Summary */}
            {metrics.unmetNeeds.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
                  الفجوات المرصودة حاليًا
                </p>
                <ul className="divide-y divide-[var(--cxa-ink-text)]/8 dark:divide-[var(--cxa-gold)]/10">
                  {metrics.unmetNeeds.slice(0, 3).map((gap) => (
                    <li
                      key={gap.topic}
                      className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-medium text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] truncate">
                        {gap.topic}
                      </span>
                      <span className="text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] font-semibold tabular-nums whitespace-nowrap">
                        {gap.memberCount} أعضاء
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Compact 4-Status Proposal Pipeline */}
          <div className="pt-4 border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 grid grid-cols-4 divide-x divide-x-reverse divide-[var(--cxa-ink-text)]/10 dark:divide-[var(--cxa-gold)]/12 text-center">
            <div>
              <p className="text-lg font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                <AnimatedCounter value={metrics.proposalsByStatus.new} />
              </p>
              <p className="text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">جديد</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[var(--cxa-amber-text)]">
                <AnimatedCounter value={metrics.proposalsByStatus.under_review} />
              </p>
              <p className="text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">مراجعة</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[var(--cxa-indigo)]">
                <AnimatedCounter value={metrics.proposalsByStatus.approved} />
              </p>
              <p className="text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">معتمد</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
                <AnimatedCounter value={metrics.proposalsByStatus.rejected} />
              </p>
              <p className="text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">مرفوض</p>
            </div>
          </div>
        </section>
      </div>

      {/* Operations Bottom Row: Member Feedback Pulse & Agent Governance Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 lammah-card rounded-[var(--cxa-radius-lg)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]" />
                <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                  نبض ملاحظات الأعضاء
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAdminRoute('feedback')}
                className="text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-lavender)] dark:hover:text-[var(--cxa-gold)]"
              >
                فتح لوحة التحليل
              </button>
            </div>

            <div className="grid grid-cols-3 divide-x divide-x-reverse divide-[var(--cxa-ink-text)]/10 dark:divide-[var(--cxa-gold)]/12 rounded-[var(--cxa-radius-md)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/14 bg-[var(--cxa-surface)]/55 dark:bg-[var(--cxa-ink)] py-4 text-center">
              <div>
                <p className="text-2xl font-bold text-[var(--cxa-indigo)]">
                  <AnimatedCounter value={metrics.stickyNotesByType.liked} />
                </p>
                <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-0.5">أعجبني</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-gold)]">
                  <AnimatedCounter value={metrics.stickyNotesByType.suggest} />
                </p>
                <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-0.5">أقترح</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[var(--cxa-amber-text)]">
                  <AnimatedCounter value={metrics.stickyNotesByType.issue} />
                </p>
                <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-0.5">مشكلة</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] pt-3.5 border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 leading-relaxed">
            إجمالي النقاط الموثقة في النظام التجريبي:{' '}
            <strong className="text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] tabular-nums">
              {metrics.totalPointsAwarded}
            </strong>{' '}
            نقطة عبر <span className="tabular-nums">{db.pointsTransactions.length}</span> عملية معتمدة.
          </p>
        </section>

        <AgentActivityLog logs={db.agentActionLogs} />
      </div>
    </div>
  );
}

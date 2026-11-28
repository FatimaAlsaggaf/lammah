import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Bot,
  CalendarDays,
  Lightbulb,
  Sparkles,
  StickyNote,
} from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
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
        className="lammah-hero-surface rounded-[28px] relative overflow-hidden text-[#FFFAF5] shadow-xl shadow-[#1A1A1A]/15"
      >
        <ArchitecturalGridPattern />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-20 w-80 h-80 rounded-full bg-[#2038E2]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-10 w-72 h-72 rounded-full bg-[#FF5A00]/18 blur-3xl"
        />

        <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <LammahOrb state="idle" size="lg" />
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#FFE6D0] tracking-wide">
                مركز ذكاء الأعضاء · لوحة قيادة إدارة الجمعية
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#FFFAF5] leading-snug text-balance">
                {topUnmetNeed
                  ? `فجوة احتياج نشطة في "${topUnmetNeed.topic}" لدى ${topUnmetNeed.memberCount} أعضاء`
                  : 'نظرة تنفيذية حية على رحلة الأعضاء وتغطية الفعاليات'}
              </h2>
              <p className="text-sm text-[#D8CFC6] leading-relaxed">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2038E2] hover:bg-[#192EC2] text-[#FFFAF5] text-sm font-semibold shadow-md shadow-[#1A1A1A]/30 transition-all whitespace-nowrap"
            >
              <Lightbulb className="w-4 h-4" />
              <span>مراجعة المقترحات ({pendingProposals.length})</span>
            </motion.button>
            <button
              type="button"
              onClick={() => setAdminRoute('opportunities')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFAF5]/10 border border-[#FFE6D0]/20 text-[#FFFAF5] text-sm font-medium hover:bg-[#FFFAF5]/15 transition-colors whitespace-nowrap"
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
        className="lammah-card rounded-[24px] overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-[#1A1A1A]/10 dark:divide-[#FFE6D0]/12"
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#787067] dark:text-[#9E958C]">
            إجمالي الأعضاء التجريبيين
          </p>
          <p className="text-3xl font-bold text-[#1A1A1A] dark:text-[#FFFAF5] mt-2">
            <AnimatedCounter value={metrics.totalMembers} />
          </p>
          <p className="text-xs text-[#2038E2] dark:text-[#66B2FF] mt-1.5 font-medium tabular-nums">
            +{metrics.newMembersCount} أعضاء جدد هذا الشهر
          </p>
        </div>

        <div className="p-5 sm:p-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#787067] dark:text-[#9E958C]">
              المشاركة والاعتماد
            </p>
            <p className="text-3xl font-bold text-[#1A1A1A] dark:text-[#FFFAF5] mt-2">
              <AnimatedCounter value={metrics.activeRegistrationsCount} />
            </p>
            <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-1.5 tabular-nums">
              حضور معتمد: {metrics.verifiedAttendancesCount}
            </p>
          </div>
          <RadialRingProgress
            percent={metrics.participationRatePercent}
            size={58}
            strokeWidth={5}
            gradientId="adminParticipationRing"
            fromColor="#2038E2"
            toColor="#007BFF"
            label={`${metrics.participationRatePercent}%`}
            labelClassName="text-[11px] font-bold text-[#1A1A1A] dark:text-[#FFFAF5]"
          />
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#787067] dark:text-[#9E958C]">
            الاحتياجات غير الملباة
          </p>
          <p className="text-3xl font-bold text-[#FF5A00] mt-2">
            <AnimatedCounter value={metrics.unmetNeedsCount} />
          </p>
          <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-1.5 tabular-nums">
            بانتظار الاعتماد: {pendingProposals.length} مقترحات
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#787067] dark:text-[#9E958C]">
            متوسط رضا التجديد
          </p>
          <p className="text-3xl font-bold text-[#2038E2] dark:text-[#66B2FF] mt-2">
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
          <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-1.5 tabular-nums">
            {metrics.renewalSummary.totalResponses} استجابات · نية إيجابية:{' '}
            {metrics.renewalSummary.definitelyOrLikelyRenew}
          </p>
        </div>
      </motion.section>

      {/* Primary Intelligence Grid: Demand vs Coverage + Actionable AI Proposal Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Demand vs Event Coverage Chart */}
        <section className="lg:col-span-7 lammah-card rounded-[24px] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                تحليل الطلب مقابل تغطية الفعاليات
              </h3>
              <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-0.5">
                عدد الأعضاء المهتمين بكل مجال مقارنة بعدد الفرص المنشورة حاليًا
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#787067] dark:text-[#9E958C] shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#FF5A00]" />
                <span>فجوة احتياج</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#2038E2]" />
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
                    <span className="font-semibold text-[#1A1A1A] dark:text-[#FFFAF5] truncate">
                      {cluster.topic}
                    </span>
                    <span className="text-xs text-[#787067] dark:text-[#9E958C] whitespace-nowrap tabular-nums">
                      {cluster.memberCount} أعضاء ·{' '}
                      <span
                        className={
                          cluster.isUnmetGap
                            ? 'text-[#C24100] dark:text-[#FF8A4C] font-semibold'
                            : 'text-[#2038E2] dark:text-[#66B2FF] font-medium'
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
                    trackClass="bg-[#FFE6D0]/55 dark:bg-[#2B2B2B]"
                    fillClass={
                      cluster.isUnmetGap
                        ? 'bg-[#FF5A00]'
                        : 'bg-gradient-to-l from-[#2038E2] to-[#007BFF]'
                    }
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Actionable AI Proposal Spotlight + Pipeline Status */}
        <section className="lg:col-span-5 lammah-card rounded-[24px] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF5A00]" />
                <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                  أبرز مقترح جاهز للقرار
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAdminRoute('proposals')}
                className="text-xs font-semibold text-[#2038E2] dark:text-[#66B2FF] hover:text-[#192EC2] dark:hover:text-[#FFE6D0] inline-flex items-center gap-1"
              >
                <span>كل المقترحات</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            {featuredProposal ? (
              <div className="rounded-2xl bg-[#FFF3E8]/65 dark:bg-[#2B2B2B] border border-[#1A1A1A]/10 dark:border-[#FFE6D0]/14 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#2038E2] dark:text-[#66B2FF]">
                    {featuredProposal.suggestedTopicKey}
                  </span>
                  <span className="font-mono font-bold text-[#C24100] dark:text-[#FF8A4C] tabular-nums">
                    {featuredProposal.interestedMemberCount} أعضاء مهتمون
                  </span>
                </div>
                <p className="text-sm font-bold text-[#1A1A1A] dark:text-[#FFFAF5] leading-snug">
                  {featuredProposal.title}
                </p>
                <p className="text-xs text-[#524B44] dark:text-[#D8CFC6] line-clamp-2 leading-relaxed">
                  {featuredProposal.rationale}
                </p>
                <button
                  type="button"
                  onClick={() => setAdminRoute('proposals')}
                  className="w-full py-2 rounded-xl bg-[#2038E2] hover:bg-[#192EC2] text-[#FFFAF5] text-xs font-semibold transition-colors"
                >
                  فتح بطاقة الاعتماد والنشر
                </button>
              </div>
            ) : (
              <p className="text-sm text-[#787067] dark:text-[#9E958C]">
                لا توجد مقترحات مسجلة بعد.
              </p>
            )}

            {/* Unmet Gaps Summary */}
            {metrics.unmetNeeds.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-[#787067] dark:text-[#9E958C]">
                  الفجوات المرصودة حاليًا
                </p>
                <ul className="divide-y divide-[#1A1A1A]/8 dark:divide-[#FFE6D0]/10">
                  {metrics.unmetNeeds.slice(0, 3).map((gap) => (
                    <li
                      key={gap.topic}
                      className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-medium text-[#1A1A1A] dark:text-[#D8CFC6] truncate">
                        {gap.topic}
                      </span>
                      <span className="text-[#C24100] dark:text-[#FF8A4C] font-semibold tabular-nums whitespace-nowrap">
                        {gap.memberCount} أعضاء
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Compact 4-Status Proposal Pipeline */}
          <div className="pt-4 border-t border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 grid grid-cols-4 divide-x divide-x-reverse divide-[#1A1A1A]/10 dark:divide-[#FFE6D0]/12 text-center">
            <div>
              <p className="text-lg font-bold text-[#2038E2] dark:text-[#66B2FF]">
                <AnimatedCounter value={metrics.proposalsByStatus.new} />
              </p>
              <p className="text-[11px] text-[#787067] dark:text-[#9E958C]">جديد</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#FF5A00]">
                <AnimatedCounter value={metrics.proposalsByStatus.under_review} />
              </p>
              <p className="text-[11px] text-[#787067] dark:text-[#9E958C]">مراجعة</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#007BFF]">
                <AnimatedCounter value={metrics.proposalsByStatus.approved} />
              </p>
              <p className="text-[11px] text-[#787067] dark:text-[#9E958C]">معتمد</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#787067] dark:text-[#9E958C]">
                <AnimatedCounter value={metrics.proposalsByStatus.rejected} />
              </p>
              <p className="text-[11px] text-[#787067] dark:text-[#9E958C]">مرفوض</p>
            </div>
          </div>
        </section>
      </div>

      {/* Operations Bottom Row: Member Feedback Pulse & Agent Governance Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 lammah-card rounded-[24px] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-[#2038E2] dark:text-[#007BFF]" />
                <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                  نبض ملاحظات الأعضاء
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAdminRoute('feedback')}
                className="text-xs font-semibold text-[#2038E2] dark:text-[#66B2FF] hover:text-[#192EC2] dark:hover:text-[#FFE6D0]"
              >
                فتح لوحة التحليل
              </button>
            </div>

            <div className="grid grid-cols-3 divide-x divide-x-reverse divide-[#1A1A1A]/10 dark:divide-[#FFE6D0]/12 rounded-2xl border border-[#1A1A1A]/10 dark:border-[#FFE6D0]/14 bg-[#FFF3E8]/55 dark:bg-[#2B2B2B] py-4 text-center">
              <div>
                <p className="text-2xl font-bold text-[#007BFF]">
                  <AnimatedCounter value={metrics.stickyNotesByType.liked} />
                </p>
                <p className="text-xs text-[#524B44] dark:text-[#D8CFC6] mt-0.5">أعجبني</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#2038E2] dark:text-[#FFE6D0]">
                  <AnimatedCounter value={metrics.stickyNotesByType.suggest} />
                </p>
                <p className="text-xs text-[#524B44] dark:text-[#D8CFC6] mt-0.5">أقترح</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#FF5A00]">
                  <AnimatedCounter value={metrics.stickyNotesByType.issue} />
                </p>
                <p className="text-xs text-[#524B44] dark:text-[#D8CFC6] mt-0.5">مشكلة</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#787067] dark:text-[#9E958C] pt-3.5 border-t border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 leading-relaxed">
            إجمالي النقاط الموثقة في النظام التجريبي:{' '}
            <strong className="text-[#1A1A1A] dark:text-[#FFFAF5] tabular-nums">
              {metrics.totalPointsAwarded}
            </strong>{' '}
            نقطة عبر <span className="tabular-nums">{db.pointsTransactions.length}</span> عملية معتمدة.
          </p>
        </section>

        <section className="lg:col-span-7 lammah-card rounded-[24px] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-[#2038E2] dark:text-[#007BFF]" />
              <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                سجل حوكمة وإجراءات وكيل لمّاح
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[#787067] dark:text-[#9E958C] tabular-nums">
              آخر {Math.min(5, db.agentActionLogs.length)} عمليات
            </span>
          </div>

          {db.agentActionLogs.length === 0 ? (
            <p className="text-sm text-[#787067] dark:text-[#9E958C]">
              لا توجد إجراءات مسجلة للوكيل بعد.
            </p>
          ) : (
            <ul className="divide-y divide-[#1A1A1A]/8 dark:divide-[#FFE6D0]/10">
              {db.agentActionLogs.slice(0, 5).map((log) => (
                <li
                  key={log.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[#2038E2] dark:text-[#66B2FF] font-semibold">
                      {log.toolName}
                    </span>
                    <p className="text-[#524B44] dark:text-[#D8CFC6] mt-0.5 leading-relaxed">
                      {log.summary}
                    </p>
                  </div>
                  <span className="text-[#787067] dark:text-[#9E958C] tabular-nums whitespace-nowrap shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString('ar-SA', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

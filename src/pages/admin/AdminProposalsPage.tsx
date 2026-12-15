import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { analyzeInterestAndUnmetNeeds } from '../../services/analytics';
import { requestAdminUnmetNeedsDiscovery } from '../../services/agentClient';
import type {
  AttendanceMode,
  InitiativeProposal,
  OpportunityCategory,
  ProposalStatus,
} from '../../types/domain';
import {
  AnimatedProgressBar,
  ArchitecturalGridPattern,
  LAMMAH_EASE,
  LAMMAH_SPRING,
  LammahOrb,
  ThinkingSkeleton,
} from '../../components/motion/LammahMotion';

const STATUS_LABELS: Record<ProposalStatus, { text: string; tone: string }> = {
  new: { text: 'جديد', tone: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]' },
  under_review: { text: 'قيد المراجعة', tone: 'text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)]' },
  approved: { text: 'معتمد ومنشور', tone: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]' },
  rejected: { text: 'مرفوض', tone: 'text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]' },
};

export function AdminProposalsPage() {
  const { db, commitDb, setProposalStatus, publishProposal, showToast } = useLammah();

  const [statusFilter, setStatusFilter] = useState<'all' | ProposalStatus>('all');
  const [discovering, setDiscovering] = useState(false);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [discoveryNote, setDiscoveryNote] = useState<string | null>(null);

  // Modal state for reviewing, editing details, and publishing an approved proposal
  const [publishingProposal, setPublishingProposal] = useState<InitiativeProposal | null>(null);
  const [pubTitle, setPubTitle] = useState('');
  const [pubDesc, setPubDesc] = useState('');
  const [pubCategory, setPubCategory] = useState<OpportunityCategory>('ورشة عمل');
  const [pubDate, setPubDate] = useState('2026-12-28');
  const [pubTime, setPubTime] = useState('06:30 مساءً — 09:00 مساءً');
  const [pubLocation, setPubLocation] = useState('الرياض — حضور مباشر وبث رقمي');
  const [pubMode, setPubMode] = useState<AttendanceMode>('هجين');
  const [pubCapacity, setPubCapacity] = useState(50);
  const [pubRequirements, setPubRequirements] = useState('');

  const unmetNeeds = useMemo(
    () => analyzeInterestAndUnmetNeeds(db).filter((c) => c.isUnmetGap),
    [db]
  );

  const visibleProposals = useMemo(() => {
    if (statusFilter === 'all') return db.initiativeProposals;
    return db.initiativeProposals.filter((p) => p.status === statusFilter);
  }, [db.initiativeProposals, statusFilter]);

  const totalMembers = Math.max(1, db.members.length);

  const openPublishModal = (proposal: InitiativeProposal) => {
    setPublishingProposal(proposal);
    setPubTitle(proposal.title);
    setPubDesc(proposal.shortDescription);
    setPubCategory('ورشة عمل');
    setPubDate('2026-12-28');
    setPubTime('06:30 مساءً — 09:00 مساءً');
    setPubLocation('الرياض — مركز الابتكار وبث رقمي');
    setPubMode('هجين');
    setPubCapacity(50);
    setPubRequirements('مفتوحة لأعضاء الجمعية المهتمين (نموذج عرض تجريبي).');
  };

  const handleConfirmPublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!publishingProposal) return;
    publishProposal(publishingProposal.id, {
      title: pubTitle,
      shortDescription: pubDesc,
      category: pubCategory,
      date: pubDate,
      time: pubTime,
      location: pubLocation,
      attendanceMode: pubMode,
      capacity: Number(pubCapacity) || 40,
      requirements: pubRequirements,
    });
    setPublishingProposal(null);
  };

  const handleRunAiDiscovery = async () => {
    setDiscovering(true);
    setDiscoveryError(null);
    setDiscoveryNote(null);
    try {
      const res = await requestAdminUnmetNeedsDiscovery(db);
      commitDb(res.updatedDb);
      setDiscoveryNote(res.reply);
      showToast('أكمل وكيل لمّاح فحص الاحتياجات غير الملباة وتحديث المقترحات.');
    } catch (err) {
      setDiscoveryError(
        err instanceof Error ? err.message : 'تعذر تشغيل التحليل الذكي حاليًا.'
      );
    } finally {
      setDiscovering(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Discovery Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: LAMMAH_EASE }}
        className="lammah-hero-surface rounded-[var(--cxa-radius-lg)] relative overflow-hidden text-[var(--cxa-white)] p-6 sm:p-7 shadow-lg shadow-[var(--cxa-ink-text)]/15"
      >
        <ArchitecturalGridPattern />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-2xl">
            <LammahOrb state={discovering ? 'thinking' : 'idle'} size="md" />
            <div>
              <p className="text-xs font-semibold text-[var(--cxa-gold)]">
                اكتشاف الفجوات بالذكاء الاصطناعي · حوكمة الاعتماد قبل النشر
              </p>
              <h2 className="text-xl sm:text-2xl font-bold mt-1">
                مقترحات المبادرات والورش الجديدة
              </h2>
              <p className="text-xs sm:text-sm text-[var(--cxa-lavender)] mt-1.5 leading-relaxed">
                يحوّل لمّاح الاهتمامات المتكررة غير المغطاة إلى ملفات قرار واضحة. لا يُنشر أي مقترح
                للأعضاء إلا بعد مراجعة الإدارة وتحديد موعده ومقره.
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRunAiDiscovery}
            disabled={discovering}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold disabled:opacity-60 shadow-md shadow-[var(--cxa-ink-text)]/30 transition-all whitespace-nowrap shrink-0"
          >
            {discovering ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {discovering ? 'جاري التحليل عبر Gemini...' : 'اكتشاف احتياجات جديدة بـ لمّاح'}
            </span>
          </motion.button>
        </div>
      </motion.section>

      {discovering && (
        <ThinkingSkeleton label="وكيل لمّاح يحلل اهتمامات الأعضاء ويرصد الفجوات غير المغطاة..." />
      )}

      {discoveryError && (
        <div
          role="alert"
          className="p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-surface)] dark:bg-[var(--cxa-indigo)]/15 border border-[var(--cxa-amber-text)]/30 text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 text-[var(--cxa-amber-text)] shrink-0 mt-0.5" />
          <span>{discoveryError}</span>
        </div>
      )}

      {discoveryNote && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="lammah-card rounded-[var(--cxa-radius-md)] p-5 border-[var(--cxa-indigo)]/25 dark:border-[var(--cxa-indigo)]/35 bg-[var(--cxa-mist)]/45 dark:bg-[var(--cxa-ink)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] text-sm space-y-1.5"
        >
          <p className="text-xs font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
            نتيجة تحليل وكيل لمّاح:
          </p>
          <p className="leading-relaxed whitespace-pre-line">{discoveryNote}</p>
        </motion.div>
      )}

      {/* Compact Unmet Gaps Strip */}
      {unmetNeeds.length > 0 && (
        <section className="lammah-card rounded-[var(--cxa-radius-md)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
              فجوات الاهتمام غير الملباة حاليًا ({unmetNeeds.length})
            </h3>
            <span className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
              0 فعاليات منشورة تغطي هذه المجالات
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {unmetNeeds.map((gap) => (
              <div
                key={gap.topic}
                className="p-3.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-surface)] dark:bg-[var(--cxa-error-soft)] border border-[var(--cxa-amber-text)]/25 dark:border-[var(--cxa-amber-text)]/35 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] truncate">
                    {gap.topic}
                  </p>
                  <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-0.5 tabular-nums">
                    {gap.memberCount} أعضاء مهتمون في بيانات العرض
                  </p>
                </div>
                <span className="text-xs font-semibold text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] whitespace-nowrap shrink-0">
                  {gap.existingProposalId ? 'له مقترح أدناه' : 'بحاجة لمقترح'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Status Segmented Filter */}
      <div
        role="group"
        aria-label="تصفية المقترحات حسب الحالة"
        className="flex items-center gap-1 p-1 bg-[var(--cxa-mist)]/50 dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/14 rounded-[var(--cxa-radius-sm)] w-fit max-w-full overflow-x-auto"
      >
        {(
          [
            { id: 'all', label: `الكل (${db.initiativeProposals.length})` },
            {
              id: 'new',
              label: `جديد (${db.initiativeProposals.filter((p) => p.status === 'new').length})`,
            },
            {
              id: 'under_review',
              label: `قيد المراجعة (${db.initiativeProposals.filter((p) => p.status === 'under_review').length})`,
            },
            {
              id: 'approved',
              label: `معتمد (${db.initiativeProposals.filter((p) => p.status === 'approved').length})`,
            },
            {
              id: 'rejected',
              label: `مرفوض (${db.initiativeProposals.filter((p) => p.status === 'rejected').length})`,
            },
          ] as const
        ).map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]'
                  : 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-slate)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="proposals-status-pill"
                  transition={LAMMAH_SPRING}
                  className="absolute inset-0 rounded-lg bg-white dark:bg-[var(--cxa-ink)] shadow-sm border border-[var(--cxa-ink-text)]/8 dark:border-[var(--cxa-gold)]/12"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Executive Decision Dossier Cards */}
      {visibleProposals.length === 0 ? (
        <div className="lammah-card rounded-[var(--cxa-radius-md)] p-10 text-center">
          <p className="text-sm font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
            لا توجد مقترحات ضمن هذا التصنيف.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {visibleProposals.map((proposal) => {
              const st = STATUS_LABELS[proposal.status];
              const isActionable = proposal.status === 'new' || proposal.status === 'under_review';
              const demandPercent = Math.min(
                100,
                Math.round((proposal.interestedMemberCount / totalMembers) * 100)
              );

              return (
                <motion.article
                  key={proposal.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: LAMMAH_EASE }}
                  className={`lammah-card rounded-[var(--cxa-radius-lg)] overflow-hidden ${
                    isActionable ? 'ring-1 ring-[var(--cxa-indigo)]/22 dark:ring-[var(--cxa-indigo)]/28' : ''
                  }`}
                >
                  <div className="p-6 space-y-5">
                    {/* Top Header + Demand Meter */}
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] flex items-center gap-2 flex-wrap">
                          <span className={`font-bold ${st.tone}`}>{st.text}</span>
                          <span aria-hidden="true">·</span>
                          <span>المجال: {proposal.suggestedTopicKey}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {new Date(proposal.createdAt).toLocaleDateString('ar-SA', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] leading-snug">
                          {proposal.title}
                        </h3>
                        <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] leading-relaxed max-w-2xl">
                          {proposal.shortDescription}
                        </p>
                      </div>

                      {/* Visual Demand Signal Box */}
                      <div className="rounded-[var(--cxa-radius-md)] bg-[var(--cxa-surface)]/65 dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/14 p-4 min-w-[210px] shrink-0 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]" />
                            <span>حجم الطلب المرصود</span>
                          </span>
                          <span className="font-mono font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] tabular-nums">
                            {proposal.interestedMemberCount} / {totalMembers}
                          </span>
                        </div>
                        <AnimatedProgressBar
                          percent={demandPercent}
                          heightClass="h-2"
                          trackClass="bg-[var(--cxa-mist)]/70 dark:bg-[var(--cxa-ink)]"
                          fillClass="bg-gradient-to-l from-[var(--cxa-indigo)] to-[var(--cxa-indigo)]"
                        />
                        <p className="text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] tabular-nums">
                          يمثل {demandPercent}% من الأعضاء التجريبيين
                        </p>
                      </div>
                    </div>

                    {/* Structured Dossier Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 text-xs">
                      <div className="space-y-3">
                        <div>
                          <p className="font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mb-1">
                            سبب اقتراح وكيل لمّاح
                          </p>
                          <p className="text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] leading-relaxed">
                            {proposal.rationale}
                          </p>
                        </div>
                        <div>
                          <p className="font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mb-1">
                            الفئة المستهدفة
                          </p>
                          <p className="text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
                            {proposal.targetAudience}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mb-1.5">
                          الأهداف والمخرجات المقترحة
                        </p>
                        <ul className="space-y-1.5 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] list-disc pr-4 leading-relaxed">
                          {proposal.objectives.map((obj, idx) => (
                            <li key={idx}>{obj}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Decision Footer */}
                  <div className="px-6 py-4 bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 flex flex-wrap items-center justify-between gap-3">
                    {proposal.status === 'approved' ? (
                      <p className="text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          تم اعتماد هذا المقترح ونشره كفعالية متاحة للأعضاء ضمن قائمة الفرص.
                        </span>
                      </p>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => openPublishModal(proposal)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-xs font-semibold shadow-sm shadow-[var(--cxa-indigo)]/20 transition-colors"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span>مراجعة التفاصيل والاعتماد والنشر</span>
                        </motion.button>

                        {proposal.status === 'new' && (
                          <button
                            type="button"
                            onClick={() => setProposalStatus(proposal.id, 'under_review')}
                            className="px-3.5 py-2 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] text-xs font-semibold hover:bg-[var(--cxa-mist)]/45 dark:hover:bg-[var(--cxa-ink)]"
                          >
                            تحويل لقيد المراجعة
                          </button>
                        )}

                        {proposal.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => setProposalStatus(proposal.id, 'rejected')}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-amber-text)]/30 bg-[var(--cxa-surface)] dark:bg-[var(--cxa-indigo)]/15 text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] text-xs font-semibold hover:bg-[var(--cxa-indigo)]/15 dark:hover:bg-[var(--cxa-indigo)]/25"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>رفض المقترح</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Mandatory Review & Publish Modal */}
      <AnimatePresence>
        {publishingProposal && (
          <motion.div
            key="publish-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="publish-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--cxa-ink)]/70 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: LAMMAH_EASE }}
              className="bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/15 rounded-[var(--cxa-radius-lg)] w-full max-w-xl my-8 overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-5 lammah-hero-surface text-[var(--cxa-white)] flex items-center justify-between relative overflow-hidden">
                <ArchitecturalGridPattern />
                <div className="relative">
                  <p className="text-xs text-[var(--cxa-gold)] font-medium">خطوة الاعتماد والنشر من الإدارة</p>
                  <h3 id="publish-modal-title" className="text-base font-bold mt-0.5">
                    مراجعة بيانات الفعالية قبل نشرها للأعضاء
                  </h3>
                </div>
                
              </div>

              <form onSubmit={handleConfirmPublish} className="p-6 space-y-4">
                <div>
                  <label
                    htmlFor="pub-title"
                    className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                  >
                    عنوان الفعالية
                  </label>
                  <input
                    id="pub-title"
                    type="text"
                    required
                    value={pubTitle}
                    onChange={(e) => setPubTitle(e.target.value)}
                    className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3.5 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] focus:outline-none focus:ring-2 focus:ring-[var(--cxa-indigo)] dark:focus:ring-[var(--cxa-indigo)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pub-desc"
                    className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                  >
                    الوصف المختصر
                  </label>
                  <textarea
                    id="pub-desc"
                    rows={2}
                    required
                    value={pubDesc}
                    onChange={(e) => setPubDesc(e.target.value)}
                    className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3.5 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] focus:outline-none focus:ring-2 focus:ring-[var(--cxa-indigo)] dark:focus:ring-[var(--cxa-indigo)]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="pub-category"
                      className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                    >
                      التصنيف
                    </label>
                    <select
                      id="pub-category"
                      value={pubCategory}
                      onChange={(e) => setPubCategory(e.target.value as OpportunityCategory)}
                      className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]"
                    >
                      <option value="ورشة عمل">ورشة عمل</option>
                      <option value="لقاء حواري">لقاء حواري</option>
                      <option value="تطوع مهني">تطوع مهني</option>
                      <option value="تواصل مهني">تواصل مهني</option>
                      <option value="إرشاد وتطوير">إرشاد وتطوير</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pub-mode"
                      className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                    >
                      طريقة الحضور
                    </label>
                    <select
                      id="pub-mode"
                      value={pubMode}
                      onChange={(e) => setPubMode(e.target.value as AttendanceMode)}
                      className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]"
                    >
                      <option value="هجين">هجين</option>
                      <option value="حضوري">حضوري</option>
                      <option value="عن بُعد">عن بُعد</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pub-date"
                      className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                    >
                      التاريخ
                    </label>
                    <input
                      id="pub-date"
                      type="date"
                      required
                      value={pubDate}
                      onChange={(e) => setPubDate(e.target.value)}
                      className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] font-mono"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pub-time"
                      className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                    >
                      الوقت
                    </label>
                    <input
                      id="pub-time"
                      type="text"
                      required
                      value={pubTime}
                      onChange={(e) => setPubTime(e.target.value)}
                      className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pub-location"
                      className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                    >
                      المكان أو رابط الحضور
                    </label>
                    <input
                      id="pub-location"
                      type="text"
                      required
                      value={pubLocation}
                      onChange={(e) => setPubLocation(e.target.value)}
                      className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pub-capacity"
                      className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                    >
                      السعة التجريبية
                    </label>
                    <input
                      id="pub-capacity"
                      type="number"
                      min={5}
                      max={500}
                      value={pubCapacity}
                      onChange={(e) => setPubCapacity(Number(e.target.value))}
                      className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pub-reqs"
                    className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                  >
                    شروط المشاركة (اختياري)
                  </label>
                  <input
                    id="pub-reqs"
                    type="text"
                    value={pubRequirements}
                    onChange={(e) => setPubRequirements(e.target.value)}
                    className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3.5 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12">
                  <button
                    type="button"
                    onClick={() => setPublishingProposal(null)}
                    className="px-4 py-2 text-sm font-medium text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]"
                  >
                    إلغاء
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    className="px-5 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold transition-colors"
                  >
                    اعتماد ونشر في فرص الأعضاء
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

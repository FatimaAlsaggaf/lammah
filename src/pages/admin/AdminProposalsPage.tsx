import {PortalSelect,PortalDate} from '../../components/PortalControls';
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
  ArrowLeft,
  ClipboardCheck,
} from 'lucide-react';
import { AdminContributions } from '../../components/ContributionPanels';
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
  BrandLight,
  LAMMAH_EASE,
  LAMMAH_SPRING,
  LammahOrb,
  ThinkingSkeleton,
} from '../../components/motion/LammahMotion';

type DiscoverySummary = { members: number; gaps: number; added: number; pending: number };
function ProposalReviewNotes({ proposal, onSave }: {
  proposal: InitiativeProposal;
  onSave: (id: string, status: ProposalStatus, notes: string) => void;
}) {
  const [notes, setNotes] = useState(proposal.adminNotes ?? '');
  const [saved, setSaved] = useState(false);
  return (
    <details className="rounded-[var(--cxa-radius-md)] border border-[var(--cxa-line)] bg-[var(--cxa-paper)]/70 px-4 py-3">
      <summary className="min-h-9 cursor-pointer text-sm font-semibold text-[var(--cxa-indigo)]">
        {proposal.adminNotes ? 'مراجعة ملاحظة الإدارة' : 'إضافة ملاحظة للإدارة'}
      </summary>
      <div className="pt-2">
        <label className="block text-xs font-medium text-[var(--cxa-slate)]" htmlFor={`review-note-${proposal.id}`}>
          ملاحظة داخلية للقرار — لا تُرسل للعضو
        </label>
        <textarea id={`review-note-${proposal.id}`} rows={2} value={notes}
          onChange={event => { setNotes(event.target.value); setSaved(false); }}
          placeholder="مثال: مراجعة الجدول الزمني مع فريق الفعاليات..."
          className="mt-2 w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-line)] bg-white p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--cxa-indigo)]" />
        <div className="mt-2 flex items-center gap-3">
          <button type="button" disabled={!notes.trim() || notes.trim() === (proposal.adminNotes ?? '').trim()}
            onClick={() => { onSave(proposal.id, proposal.status === 'new' ? 'under_review' : proposal.status, notes.trim()); setSaved(true); }}
            className="min-h-10 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] px-4 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">
            حفظ الملاحظة
          </button>
          {saved && <span role="status" className="text-xs font-medium text-[var(--cxa-indigo)]">حُفظت</span>}
        </div>
      </div>
    </details>
  );
}

const STATUS_LABELS: Record<ProposalStatus, { text: string; tone: string }> = {
  new: { text: 'جديد', tone: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]' },
  under_review: { text: 'قيد المراجعة', tone: 'text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)]' },
  approved: { text: 'معتمد ومنشور', tone: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]' },
  rejected: { text: 'مرفوض', tone: 'text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]' },
};

function AgentProposalsPage() {
  const { db, commitDb, setProposalStatus, publishProposal, showToast } = useLammah();

  const [proposalLimit,setProposalLimit]=useState(4);
  const [statusFilter, setStatusFilter] = useState<'all' | ProposalStatus>('all');
  const [discovering, setDiscovering] = useState(false);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [discoverySummary, setDiscoverySummary] = useState<DiscoverySummary | null>(null);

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

  const needsWithoutProposal=unmetNeeds.filter(gap=>!gap.existingProposalId);
  const needsWithProposal=unmetNeeds.length-needsWithoutProposal.length;
  const visibleProposals = useMemo(() => {
    if (statusFilter === 'all') return db.initiativeProposals;
    return db.initiativeProposals.filter((p) => p.status === statusFilter);
  }, [db.initiativeProposals, statusFilter]);

  const totalMembers = Math.max(1, db.members.length);
  const nextReviewStatus: 'new' | 'under_review' = db.initiativeProposals.some(
    proposal => proposal.status === 'new'
  ) ? 'new' : 'under_review';
  const navigateToReviews = () => {
    setStatusFilter(nextReviewStatus);setProposalLimit(4);
    document.getElementById('proposal-review-list')?.scrollIntoView({
      behavior: 'smooth', block: 'start'
    });
  };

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
    setPubRequirements('مفتوحة للأعضاء المهتمين.');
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
    setDiscoverySummary(null);
    try {
      const res = await requestAdminUnmetNeedsDiscovery(db);
      if (!res.executedTools?.some(tool => tool.name === 'analyzeUnmetNeeds')) {
        throw new Error('لم يكتمل التحليل. جرّب مرة أخرى.');
      }
      const previous = new Set(db.initiativeProposals.map(proposal => proposal.id));
      const added = res.updatedDb.initiativeProposals.filter(proposal => !previous.has(proposal.id)).length;
      const gaps = analyzeInterestAndUnmetNeeds(res.updatedDb).filter(cluster => cluster.isUnmetGap).length;
      const pending = res.updatedDb.initiativeProposals.filter(proposal =>
        proposal.status === 'new' || proposal.status === 'under_review').length;
      commitDb(res.updatedDb);
      setDiscoverySummary({ members: res.updatedDb.members.length, gaps, added, pending });
      showToast(added ? 'أضيفت مقترحات جديدة للمراجعة.' : 'لا توجد مقترحات جديدة.');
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
        className="lammah-proposal-hero rounded-[24px] relative overflow-hidden p-5 sm:p-7"
      >
        <BrandLight light />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-2xl">
            <LammahOrb state={discovering ? 'thinking' : 'idle'} size="md" />
            <div>
              <p className="text-xs font-semibold text-[#765727]">
                من صوت العضو إلى مبادرة قابلة للتنفيذ
              </p>
              <h2 className="text-xl sm:text-2xl font-bold mt-1">
                مقترحات المبادرات
              </h2>
              <p className="text-xs sm:text-sm text-[var(--cxa-slate)] mt-1.5 leading-relaxed">
                اكتشف ما يحتاجه الأعضاء وحوّله إلى مبادرات.
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRunAiDiscovery}
            disabled={discovering}
            className="lammah-analysis-button inline-flex min-h-12 items-center justify-center gap-3 px-5 py-2.5 rounded-2xl text-sm font-bold disabled:opacity-60 shrink-0"
          >
            {discovering ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span className="lammah-analysis-icon"><Lightbulb className="w-5 h-5" /></span>
            )}
            <span>
              {discovering ? 'جاري التحليل…' : 'تحليل الاحتياجات'}
            </span>
          </motion.button>
        </div>
      </motion.section>

      <section aria-label="كيف تعمل مقترحات الوكيل" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          { step: '01', label: 'اكتشاف الاحتياج', detail: 'يحلّل لمّاح الاهتمامات ويرصد الفجوات' },
          { step: '02', label: 'مراجعة الإدارة', detail: 'قرار بالموافقة أو التعديل أو الرفض' },
          { step: '03', label: 'نشر المبادرة', detail: 'بعد الاعتماد فقط تظهر ضمن الفرص' },
        ].map((step) => (
          <div key={step.step} className="flex items-start gap-3 rounded-[var(--cxa-radius-md)] border border-[var(--cxa-line)] bg-white px-4 py-3">
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo-soft)] text-xs font-extrabold tabular-nums text-[var(--cxa-indigo)]">
              {step.step}
            </span>
            <span className="min-w-0">
              <strong className="block text-sm text-[var(--cxa-ink-text)]">{step.label}</strong>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--cxa-slate)]">{step.detail}</span>
            </span>
          </div>
        ))}
      </section>

      {discovering && (
        <ThinkingSkeleton label="لمّاح يبحث عن احتياجات الأعضاء…" />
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

      {discoverySummary && (
        <motion.section aria-label="نتيجة فحص الاحتياجات" role="status"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="lammah-card overflow-hidden rounded-[var(--cxa-radius-lg)] border border-[var(--cxa-indigo)]/20 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cxa-line)] bg-[var(--cxa-mist)]/45 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-6 w-6 text-[var(--cxa-indigo)]" />
              <div>
                <h3 className="text-base font-bold text-[var(--cxa-indigo)]">نتائج التحليل</h3>
                
              </div>
            </div>
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[var(--cxa-indigo)]">القرار بيد الإدارة</span>
          </div>
          <div className="grid grid-cols-3 gap-2 px-4 py-5 sm:gap-4 sm:px-6">
            {[
              { label: 'الأعضاء المشمولون بالتحليل', value: discoverySummary.members },
              { label: 'احتياجات مشتركة غير مغطاة', value: discoverySummary.gaps },
              { label: 'مقترحات أضيفت الآن', value: discoverySummary.added },
            ].map(item => (
              <div key={item.label} className="rounded-[var(--cxa-radius-md)] bg-[var(--cxa-paper)] p-3 text-center">
                <p className="text-2xl font-extrabold tabular-nums text-[var(--cxa-indigo)]">{item.value}</p>
                <p className="mt-1 text-[11px] font-medium text-[var(--cxa-slate)] sm:text-xs">{item.label}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cxa-line)] px-5 py-4 sm:px-6">
            <p className="max-w-xl text-sm leading-relaxed text-[var(--cxa-ink-text)]">
              {discoverySummary.added > 0
                ? 'تحوّلت احتياجات مشتركة إلى مقترحات جديدة. راجع التفاصيل أدناه.'
                : needsWithoutProposal.length > 0
                  ? 'بعض الاحتياجات لم تُحوّل إلى مقترحات بعد. يمكن إعادة التحليل.'
                  : needsWithProposal > 0
                    ? 'الاحتياجات المرصودة مرتبطة بمقترحات سابقة؛ لم يُنشأ أي تكرار.'
                    : 'لا توجد احتياجات مشتركة غير مغطاة في البيانات الحالية.'}
            </p>
            {discoverySummary.pending > 0 && (
              <button type="button"
                onClick={navigateToReviews}
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] px-4 text-sm font-semibold text-white hover:opacity-90">
                <ClipboardCheck className="h-4 w-4" /> مراجعة المقترحات <ArrowLeft className="h-4 w-4" />
              </button>
            )}
          </div>
        </motion.section>
      )}

      {/* Compact Unmet Gaps Strip */}
      {needsWithoutProposal.length > 0 && (
        <section className="lammah-card rounded-[var(--cxa-radius-md)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
              احتياجات لم يُقترح لها حل ({needsWithoutProposal.length})
            </h3>
            <span className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
              اهتمام عضوين أو أكثر · لا توجد فرصة منشورة مطابقة
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {needsWithoutProposal.map((gap) => (
              <div
                key={gap.topic}
                className="flex items-center justify-between gap-3 rounded-[var(--cxa-radius-md)] border border-[var(--cxa-indigo)]/15 bg-[var(--cxa-mist)]/35 p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] truncate">
                    {gap.topic}
                  </p>
                  <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-0.5 tabular-nums">
                    {gap.memberCount} أعضاء مهتمون
                  </p>
                </div>
                <span className="text-xs font-semibold text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] whitespace-nowrap shrink-0">
                  لم يُقترح بعد
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-base font-bold text-[var(--cxa-indigo)]">مقترحات المبادرات</h3><span className="text-xs text-[var(--cxa-slate)]">راجع المقترحات الحالية واتخذ قرارًا قبل النشر</span></div>
      {/* Status Segmented Filter */}
      <div
        role="group"
        aria-label="تصفية المقترحات حسب الحالة"
        id="proposal-review-list"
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
              onClick={() => {setStatusFilter(tab.id);setProposalLimit(4);}}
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
            {visibleProposals.slice(0,proposalLimit).map((proposal) => {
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
                  <div className="p-4 sm:p-6 space-y-4">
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
                            <span>الأعضاء المهتمون</span>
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
                          {demandPercent}% من إجمالي الأعضاء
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

                  {(proposal.status === 'new' || proposal.status === 'under_review') && (
                    <div className="px-6 pb-5">
                      <ProposalReviewNotes proposal={proposal} onSave={setProposalStatus} />
                    </div>
                  )}
                  {proposal.adminNotes && proposal.status !== 'new' && proposal.status !== 'under_review' && (
                    <p className="px-6 pb-4 text-xs text-[var(--cxa-slate)]">ملاحظة الإدارة: {proposal.adminNotes}</p>
                  )}
                  {/* Decision Footer */}
                  <div className="px-6 py-4 bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 flex flex-wrap items-center justify-between gap-3">
                    {proposal.status === 'approved' ? (
                      <p className="text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          تم اعتماد هذا المقترح ونشره كفعالية متاحة للأعضاء ضمن قائمة الفرص.
                        </span>
                      </p>
                    ) : proposal.status === 'rejected' ? (
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-medium text-[var(--cxa-slate)]">
                          المقترح مرفوض ولا يمكن نشره قبل إعادة فتحه للمراجعة.
                        </span>
                        <button type="button" onClick={() => setProposalStatus(proposal.id, 'under_review')}
                          className="min-h-10 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-indigo)]/25 px-4 text-xs font-bold text-[var(--cxa-indigo)] hover:bg-[var(--cxa-mist)]">
                          إعادة فتح للمراجعة
                        </button>
                      </div>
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

                        <button
                            type="button"
                            onClick={() => setProposalStatus(proposal.id, 'rejected')}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-amber-text)]/30 bg-[var(--cxa-surface)] dark:bg-[var(--cxa-indigo)]/15 text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] text-xs font-semibold hover:bg-[var(--cxa-indigo)]/15 dark:hover:bg-[var(--cxa-indigo)]/25"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>رفض المقترح</span>
                          </button>
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
          {visibleProposals.length>proposalLimit&&<div className="flex flex-wrap items-center justify-center gap-3"><span className="text-xs text-[var(--cxa-slate)]">عرض {proposalLimit} من {visibleProposals.length}</span><button type="button" onClick={()=>setProposalLimit(v=>v+4)} className="min-h-11 rounded-xl border border-[var(--cxa-line)] bg-white px-5 text-sm font-bold text-[var(--cxa-indigo)]">عرض المزيد</button></div>}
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
                <BrandLight />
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
                    <PortalSelect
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
                    </PortalSelect>
                  </div>

                  <div>
                    <label
                      htmlFor="pub-mode"
                      className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                    >
                      طريقة الحضور
                    </label>
                    <PortalSelect
                      id="pub-mode"
                      value={pubMode}
                      onChange={(e) => setPubMode(e.target.value as AttendanceMode)}
                      className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]"
                    >
                      <option value="هجين">هجين</option>
                      <option value="حضوري">حضوري</option>
                      <option value="عن بُعد">عن بُعد</option>
                    </PortalSelect>
                  </div>

                  <div>
                    <label
                      htmlFor="pub-date"
                      className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1"
                    >
                      التاريخ
                    </label>
                    <PortalDate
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
                      السعة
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

export function AdminProposalsPage(){const {db}=useLammah();const [tab,setTab]=useState<'agent'|'members'>('agent');const pending=(db.contributionRequests??[]).filter(r=>r.status==='submitted'||r.status==='under_review').length;return <div className="space-y-4"><div className="flex gap-2 rounded-xl bg-[var(--cxa-mist)]/40 p-1">{([{id:'agent',label:'مقترحات لمّاح'},{id:'members',label:'مساهمات الأعضاء'+(pending?' ('+pending+')':'')}] as const).map(t=><button key={t.id} type="button" onClick={()=>setTab(t.id)} aria-pressed={tab===t.id} className={'flex-1 min-h-11 rounded-lg px-2 text-xs font-bold '+(tab===t.id?'bg-white text-[var(--cxa-indigo)] shadow-sm':'text-[var(--cxa-slate)]')}>{t.label}</button>)}</div>{tab==='agent'?<AgentProposalsPage/>:<AdminContributions/>}</div>}

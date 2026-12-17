import { EventQualityPanel } from '../../components/EventQualityFeedback';
import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  ClipboardCheck,
  Heart,
  Lightbulb,
  Loader2,
  Sparkles,
  ListChecks,
  Star,
} from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { computeAdminMetrics } from '../../services/analytics';
import { requestFeedbackSummary } from '../../services/agentClient';
import type { RenewalIntent, StickyNoteType } from '../../types/domain';
import {
  LAMMAH_EASE,
  LAMMAH_SPRING,
  ThinkingSkeleton,
} from '../../components/motion/LammahMotion';

const INTENT_LABELS: Record<RenewalIntent, { label: string; tone: string }> = {
  definitely_renew: { label: 'سيجدد بالتأكيد', tone: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]' },
  likely_renew: { label: 'يميل للتجديد', tone: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]' },
  unsure: { label: 'لم يقرر بعد', tone: 'text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)]' },
  not_renewing: { label: 'لا ينوي التجديد', tone: 'text-[var(--cxa-amber-text)]' },
};

const NOTE_STYLES: Record<
  StickyNoteType,
  { label: string; bg: string; text: string; icon: React.ComponentType<{ className?: string }> }
> = {
  liked: {
    label: 'أعجبني',
    bg: 'bg-[var(--cxa-surface)] dark:bg-[var(--cxa-ink)] border-[var(--cxa-indigo)]/25 dark:border-[var(--cxa-indigo)]/35',
    text: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]',
    icon: Heart,
  },
  suggest: {
    label: 'أقترح',
    bg: 'bg-[var(--cxa-surface)] dark:bg-[var(--cxa-ink)] border-[var(--cxa-line)] dark:border-[var(--cxa-gold)]/22',
    text: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-gold)]',
    icon: Lightbulb,
  },
  issue: {
    label: 'واجهتني مشكلة',
    bg: 'bg-[var(--cxa-surface)] dark:bg-[var(--cxa-error-soft)] border-[var(--cxa-amber-text)]/28 dark:border-[var(--cxa-amber-text)]/38',
    text: 'text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)]',
    icon: AlertTriangle,
  },
};

export function AdminFeedbackPage() {
  const { db, commitDb, showToast } = useLammah();
  const [noteFilter, setNoteFilter] = useState<'all' | StickyNoteType>('all');
  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const visibleNotes =
    noteFilter === 'all'
      ? db.stickyNotes
      : db.stickyNotes.filter((n) => n.type === noteFilter);

  const handleSummarize = async () => {
    setSummarizing(true);
    setSummaryError(null);
    try {
      const res = await requestFeedbackSummary(db);
      commitDb(res.updatedDb);
      showToast('تم إعداد ملخص الملاحظات.');
    } catch (err) {
      setSummaryError(
        err instanceof Error ? err.message : 'تعذر تلخيص الملاحظات حاليًا.'
      );
    } finally {
      setSummarizing(false);
    }
  };

  const summary = db.lastFeedbackSummary;
  const metrics=computeAdminMetrics(db);
  const renewal=metrics.renewalSummary;

  return (
    <div className="space-y-8">
      {/* Header + Gemini Summary Trigger */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
            صوت الأعضاء والزوار
          </h2>
          <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-1">
            تقييمات الفعاليات، ملاحظات الأعضاء، وفرص تحسين التجربة.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSummarize}
          disabled={summarizing || (db.stickyNotes.length === 0 && db.renewalFeedbacks.length === 0)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold disabled:opacity-60 shadow-sm shadow-[var(--cxa-indigo)]/25 transition-all whitespace-normal shrink-0"
        >
          {summarizing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ListChecks className="w-5 h-5 lammah-summary-icon" />
          )}
          <span>{summarizing ? 'جاري التلخيص…' : 'تلخيص الملاحظات بذكاء لمّاح'}</span>
        </motion.button>
      </div>

      {summarizing && (
        <ThinkingSkeleton label="لمّاح يقرأ جميع ملاحظات الأعضاء ويستخلص الأنماط المتكررة..." />
      )}

      {summaryError && (
        <div
          role="alert"
          className="p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-surface)] dark:bg-[var(--cxa-indigo)]/15 border border-[var(--cxa-amber-text)]/30 text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 text-[var(--cxa-amber-text)] shrink-0 mt-0.5" />
          <span>{summaryError}</span>
        </div>
      )}

      {/* Gemini Executive Summary Panel */}
      {summary && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: LAMMAH_EASE }}
          className="lammah-card border-[var(--cxa-indigo)]/25 dark:border-[var(--cxa-indigo)]/35 rounded-[var(--cxa-radius-md)] p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12">
            <div className="flex items-center gap-2">
              <ListChecks className="w-5 h-5 text-[var(--cxa-indigo)]" />
              <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                ملخص الملاحظات
              </h3>
            </div>
            <span className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] tabular-nums">
              عدد الملاحظات: {summary.totalNotesAnalyzed} ·{' '}
              {new Date(summary.generatedAt).toLocaleTimeString('ar-SA', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] leading-relaxed">
            {summary.executiveSummary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-surface)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-indigo)]/25 dark:border-[var(--cxa-indigo)]/35 space-y-2">
              <p className="text-xs font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                نقاط قوة أعجبت الأعضاء
              </p>
              <ul className="space-y-1 text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] list-disc pr-4">
                {summary.likedHighlights.length > 0 ? (
                  summary.likedHighlights.map((item, i) => <li key={i}>{item}</li>)
                ) : (
                  <li>لا توجد عناصر كافية بعد.</li>
                )}
              </ul>
            </div>

            <div className="p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-surface)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-line)] dark:border-[var(--cxa-gold)]/22 space-y-2">
              <p className="text-xs font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-gold)]">
                فرص ومقترحات التحسين
              </p>
              <ul className="space-y-1 text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] list-disc pr-4">
                {summary.improvementSuggestions.length > 0 ? (
                  summary.improvementSuggestions.map((item, i) => <li key={i}>{item}</li>)
                ) : (
                  <li>لا توجد مقترحات مسجلة بعد.</li>
                )}
              </ul>
            </div>

            <div className="p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-surface)] dark:bg-[var(--cxa-error-soft)] border border-[var(--cxa-amber-text)]/28 dark:border-[var(--cxa-amber-text)]/38 space-y-2">
              <p className="text-xs font-bold text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)]">
                مشكلات تحتاج معالجة
              </p>
              <ul className="space-y-1 text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] list-disc pr-4">
                {summary.issuesToAddress.length > 0 ? (
                  summary.issuesToAddress.map((item, i) => <li key={i}>{item}</li>)
                ) : (
                  <li>لم تُرصد مشكلات متكررة حاليًا.</li>
                )}
              </ul>
            </div>
          </div>
        </motion.section>
      )}

      <EventQualityPanel />
      {/* Sticky Notes Review Board */}
      <section className="lammah-card rounded-2xl p-4 sm:p-5 space-y-3"><h3 className="font-bold">مؤشرات صوت العضو</h3><div className="grid grid-cols-3 gap-2">{([{label:'أعجبني',count:metrics.stickyNotesByType.liked},{label:'مقترحات تحسين',count:metrics.stickyNotesByType.suggest},{label:'مشكلات',count:metrics.stickyNotesByType.issue}]).map(item=><div key={item.label} className="rounded-xl bg-[var(--cxa-mist)]/45 p-3 text-center"><b className="text-xl font-bold tabular-nums text-[var(--cxa-indigo)]">{item.count}</b><p className="text-xs mt-1">{item.label}</p></div>)}</div></section>
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
            ملاحظات الأعضاء الخاصة ({db.stickyNotes.length})
          </h3>
          <div
            role="group"
            aria-label="تصفية ملاحظات الأعضاء"
            className="flex items-center gap-1 p-1 bg-[var(--cxa-mist)]/50 dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/14 rounded-[var(--cxa-radius-sm)] w-fit"
          >
            {(
              [
                { id: 'all', label: 'الكل' },
                { id: 'liked', label: 'أعجبني' },
                { id: 'suggest', label: 'أقترح' },
                { id: 'issue', label: 'مشكلة' },
              ] as const
            ).map((tab) => {
              const active = noteFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setNoteFilter(tab.id)}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]'
                      : 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-slate)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-feedback-filter"
                      transition={LAMMAH_SPRING}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[var(--cxa-ink)] shadow-sm border border-[var(--cxa-ink-text)]/8 dark:border-[var(--cxa-gold)]/12"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleNotes.map((note) => {
            const st = NOTE_STYLES[note.type];
            const Icon = st.icon;
            return (
              <article
                key={note.id}
                className={`${st.bg} border rounded-[var(--cxa-radius-md)] p-5 flex flex-col justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5`}
              >
                <div>
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${st.text}`}>
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{st.label}</span>
                    <span aria-hidden="true" className="opacity-40">
                      ·
                    </span>
                    <span className="truncate">{note.topic}</span>
                  </div>
                  <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-3 leading-relaxed">
                    {note.content}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--cxa-ink-text)]/8 dark:border-[var(--cxa-gold)]/12 flex items-center justify-between text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
                  <span className="font-medium">{note.memberName}</span>
                  <span className="tabular-nums">
                    {new Date(note.createdAt).toLocaleDateString('ar-SA', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Renewal Feedback Table */}
      <section className="lammah-card rounded-[var(--cxa-radius-md)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]" />
            <div>
              <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                نتائج تقييمات العضوية ونوايا التجديد
              </h3>
              <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
                تُعرض هنا نوايا التجديد المسجلة من الأعضاء بوضوح منفصل عن إتمام التجديد الفعلي.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
            {db.renewalFeedbacks.length} استجابة
          </span>
        </div>

        <div className="p-4 sm:px-6 space-y-2 border-b border-[var(--cxa-line)]"><div className="grid grid-cols-2 lg:grid-cols-4 gap-2">{[
          {label:'استجابات التقييم',value:renewal.totalResponses},
          {label:'متوسط الرضا / 5',value:renewal.totalResponses?renewal.averageSatisfaction:'—'},
          {label:'يميلون للتجديد',value:renewal.totalResponses?Math.round(renewal.definitelyOrLikelyRenew/renewal.totalResponses*100)+'%':'—'},
          {label:'مترددون أو لا ينوون التجديد',value:renewal.unsureOrNotRenewing},
        ].map(item=><div key={item.label} className="rounded-xl bg-[var(--cxa-mist)]/45 p-3 text-center"><b className="block text-xl font-bold tabular-nums text-[var(--cxa-indigo)]">{item.value}</b><span className="text-xs">{item.label}</span></div>)}</div><p className="text-xs text-[var(--cxa-slate)]">النسبة من المستجيبين فقط. نية التجديد ليست تجديدًا فعليًا.</p></div>
        {db.renewalFeedbacks.length === 0 ? (
          <p className="p-8 text-center text-sm text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
            لم تُسجل تقييمات تجديد حتى الآن.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] border-b border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">العضو</th>
                  <th className="py-3.5 px-4 font-semibold">الرضا</th>
                  <th className="py-3.5 px-4 font-semibold">الاستفادة والأهداف</th>
                  <th className="py-3.5 px-4 font-semibold">نية التجديد المسجلة</th>
                  <th className="py-3.5 px-4 font-semibold">التجديد الفعلي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cxa-ink-text)]/8 dark:divide-[var(--cxa-gold)]/10">
                {db.renewalFeedbacks.map((fb) => {
                  const intentMeta = INTENT_LABELS[fb.renewalIntent];
                  return (
                    <tr
                      key={fb.id}
                      className="hover:bg-[var(--cxa-mist)]/25 dark:hover:bg-[var(--cxa-ink)]/70 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                          {fb.memberName}
                        </p>
                        {fb.openComment && (
                          <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-0.5 max-w-xs line-clamp-2">
                            &quot;{fb.openComment}&quot;
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                          <Star className="w-4 h-4 fill-[#A66E45] text-[#A66E45]" />
                          {fb.satisfactionRating} / 5
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
                        <p>الاستفادة: {fb.valuePerceived}</p>
                        <p className="text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-0.5">
                          {fb.goalProgressRating}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs font-bold">
                        <span className={intentMeta.tone}>{intentMeta.label}</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
                        غير منفّذ (نية فقط)
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

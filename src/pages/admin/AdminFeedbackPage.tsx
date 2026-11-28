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
  Star,
} from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { requestFeedbackSummary } from '../../services/agentClient';
import type { RenewalIntent, StickyNoteType } from '../../types/domain';
import {
  LAMMAH_EASE,
  LAMMAH_SPRING,
  ThinkingSkeleton,
} from '../../components/motion/LammahMotion';

const INTENT_LABELS: Record<RenewalIntent, { label: string; tone: string }> = {
  definitely_renew: { label: 'سيجدد بالتأكيد', tone: 'text-[#2038E2] dark:text-[#66B2FF]' },
  likely_renew: { label: 'يميل للتجديد', tone: 'text-[#007BFF] dark:text-[#66B2FF]' },
  unsure: { label: 'لم يقرر بعد', tone: 'text-[#C24100] dark:text-[#FF8A4C]' },
  not_renewing: { label: 'لا ينوي التجديد', tone: 'text-[#FF5A00]' },
};

const NOTE_STYLES: Record<
  StickyNoteType,
  { label: string; bg: string; text: string; icon: React.ComponentType<{ className?: string }> }
> = {
  liked: {
    label: 'أعجبني',
    bg: 'bg-[#F0F7FF] dark:bg-[#1D2835] border-[#007BFF]/25 dark:border-[#007BFF]/35',
    text: 'text-[#144CA8] dark:text-[#66B2FF]',
    icon: Heart,
  },
  suggest: {
    label: 'أقترح',
    bg: 'bg-[#FFF4EA] dark:bg-[#2B241E] border-[#E8C9AD] dark:border-[#FFE6D0]/22',
    text: 'text-[#2038E2] dark:text-[#FFE6D0]',
    icon: Lightbulb,
  },
  issue: {
    label: 'واجهتني مشكلة',
    bg: 'bg-[#FFF1EA] dark:bg-[#2D201A] border-[#FF5A00]/28 dark:border-[#FF5A00]/38',
    text: 'text-[#C24100] dark:text-[#FF8A4C]',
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
      showToast('تم تلخيص ملاحظات الأعضاء واقتراح جوانب التحسين عبر Gemini بنجاح.');
    } catch (err) {
      setSummaryError(
        err instanceof Error ? err.message : 'تعذر تلخيص الملاحظات حاليًا.'
      );
    } finally {
      setSummarizing(false);
    }
  };

  const summary = db.lastFeedbackSummary;

  return (
    <div className="space-y-8">
      {/* Header + Gemini Summary Trigger */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
            مراجعة ملاحظات الأعضاء وتقييمات التجديد
          </h2>
          <p className="text-sm text-[#524B44] dark:text-[#D8CFC6] mt-1">
            تصل جميع بطاقات Sticky Notes الخاصة إلى لوحة الإدارة هنا، مع إمكانية تلخيصها واكتشاف
            جوانب التحسين المتكررة عبر Gemini.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSummarize}
          disabled={summarizing || (db.stickyNotes.length === 0 && db.renewalFeedbacks.length === 0)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2038E2] hover:bg-[#192EC2] text-[#FFFAF5] text-sm font-semibold disabled:opacity-60 shadow-sm shadow-[#2038E2]/25 transition-all whitespace-nowrap shrink-0"
        >
          {summarizing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>{summarizing ? 'جاري التلخيص عبر Gemini...' : 'تلخيص الملاحظات بذكاء لمّاح'}</span>
        </motion.button>
      </div>

      {summarizing && (
        <ThinkingSkeleton label="لمّاح يقرأ جميع ملاحظات الأعضاء ويستخلص الأنماط المتكررة..." />
      )}

      {summaryError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#FFF1EA] dark:bg-[#FF5A00]/15 border border-[#FF5A00]/30 text-[#C24100] dark:text-[#FF8A4C] text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 text-[#FF5A00] shrink-0 mt-0.5" />
          <span>{summaryError}</span>
        </div>
      )}

      {/* Gemini Executive Summary Panel */}
      {summary && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: LAMMAH_EASE }}
          className="lammah-card border-[#2038E2]/25 dark:border-[#007BFF]/35 rounded-2xl p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF5A00]" />
              <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                ملخص لمّاح الذكي لملاحظات الأعضاء (Gemini)
              </h3>
            </div>
            <span className="text-xs text-[#787067] dark:text-[#9E958C] tabular-nums">
              بناءً على {summary.totalNotesAnalyzed} ملاحظة ·{' '}
              {new Date(summary.generatedAt).toLocaleTimeString('ar-SA', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          <p className="text-sm text-[#1A1A1A] dark:text-[#FFFAF5] leading-relaxed">
            {summary.executiveSummary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[#F0F7FF] dark:bg-[#1D2835] border border-[#007BFF]/25 dark:border-[#007BFF]/35 space-y-2">
              <p className="text-xs font-bold text-[#144CA8] dark:text-[#66B2FF]">
                نقاط قوة أعجبت الأعضاء
              </p>
              <ul className="space-y-1 text-xs text-[#524B44] dark:text-[#D8CFC6] list-disc pr-4">
                {summary.likedHighlights.length > 0 ? (
                  summary.likedHighlights.map((item, i) => <li key={i}>{item}</li>)
                ) : (
                  <li>لا توجد عناصر كافية بعد.</li>
                )}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#FFF4EA] dark:bg-[#2B241E] border border-[#E8C9AD] dark:border-[#FFE6D0]/22 space-y-2">
              <p className="text-xs font-bold text-[#2038E2] dark:text-[#FFE6D0]">
                فرص ومقترحات التحسين
              </p>
              <ul className="space-y-1 text-xs text-[#524B44] dark:text-[#D8CFC6] list-disc pr-4">
                {summary.improvementSuggestions.length > 0 ? (
                  summary.improvementSuggestions.map((item, i) => <li key={i}>{item}</li>)
                ) : (
                  <li>لا توجد مقترحات مسجلة بعد.</li>
                )}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#FFF1EA] dark:bg-[#2D201A] border border-[#FF5A00]/28 dark:border-[#FF5A00]/38 space-y-2">
              <p className="text-xs font-bold text-[#C24100] dark:text-[#FF8A4C]">
                مشكلات تحتاج معالجة
              </p>
              <ul className="space-y-1 text-xs text-[#524B44] dark:text-[#D8CFC6] list-disc pr-4">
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

      {/* Sticky Notes Review Board */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
            ملاحظات الأعضاء الخاصة ({db.stickyNotes.length})
          </h3>
          <div
            role="group"
            aria-label="تصفية ملاحظات الأعضاء"
            className="flex items-center gap-1 p-1 bg-[#FFE6D0]/50 dark:bg-[#232323] border border-[#1A1A1A]/10 dark:border-[#FFE6D0]/14 rounded-xl w-fit"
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
                      ? 'text-[#1A1A1A] dark:text-[#FFFAF5]'
                      : 'text-[#524B44] dark:text-[#9E958C] hover:text-[#1A1A1A] dark:hover:text-[#FFFAF5]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-feedback-filter"
                      transition={LAMMAH_SPRING}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[#2B2B2B] shadow-sm border border-[#1A1A1A]/8 dark:border-[#FFE6D0]/12"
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
                className={`${st.bg} border rounded-2xl p-5 flex flex-col justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5`}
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
                  <p className="text-sm text-[#1A1A1A] dark:text-[#FFFAF5] mt-3 leading-relaxed">
                    {note.content}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#1A1A1A]/8 dark:border-[#FFE6D0]/12 flex items-center justify-between text-xs text-[#524B44] dark:text-[#D8CFC6]">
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
      <section className="lammah-card rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#2038E2] dark:text-[#007BFF]" />
            <div>
              <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                نتائج تقييمات العضوية ونوايا التجديد
              </h3>
              <p className="text-xs text-[#787067] dark:text-[#9E958C]">
                تُعرض هنا نوايا التجديد المسجلة من الأعضاء بوضوح منفصل عن إتمام التجديد الفعلي.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#787067] dark:text-[#9E958C]">
            {db.renewalFeedbacks.length} استجابة
          </span>
        </div>

        {db.renewalFeedbacks.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#787067] dark:text-[#9E958C]">
            لم تُسجل تقييمات تجديد حتى الآن.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-[#FFFDF9] dark:bg-[#1E1E1E] border-b border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 text-xs text-[#787067] dark:text-[#9E958C]">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">العضو</th>
                  <th className="py-3.5 px-4 font-semibold">الرضا</th>
                  <th className="py-3.5 px-4 font-semibold">الاستفادة والأهداف</th>
                  <th className="py-3.5 px-4 font-semibold">نية التجديد المسجلة</th>
                  <th className="py-3.5 px-4 font-semibold">التجديد الفعلي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]/8 dark:divide-[#FFE6D0]/10">
                {db.renewalFeedbacks.map((fb) => {
                  const intentMeta = INTENT_LABELS[fb.renewalIntent];
                  return (
                    <tr
                      key={fb.id}
                      className="hover:bg-[#FFE6D0]/25 dark:hover:bg-[#2B2B2B]/70 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#1A1A1A] dark:text-[#FFFAF5]">
                          {fb.memberName}
                        </p>
                        {fb.openComment && (
                          <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-0.5 max-w-xs line-clamp-2">
                            &quot;{fb.openComment}&quot;
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                          <Star className="w-4 h-4 fill-[#FF5A00] text-[#FF5A00]" />
                          {fb.satisfactionRating} / 5
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#524B44] dark:text-[#D8CFC6]">
                        <p>الاستفادة: {fb.valuePerceived}</p>
                        <p className="text-[#787067] dark:text-[#9E958C] mt-0.5">
                          {fb.goalProgressRating}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs font-bold">
                        <span className={intentMeta.tone}>{intentMeta.label}</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#787067] dark:text-[#9E958C]">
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

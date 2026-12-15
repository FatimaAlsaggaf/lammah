import React, { useState } from 'react';
import {
  BookOpenCheck,
  Bot,
  BrainCircuit,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  Lightbulb,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { AgentActionLog } from '../types/domain';

interface ActivityMeta {
  title: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const ACTIVITY_LABELS: Record<string, ActivityMeta> = {
  getMemberGoals: { title: 'قرأ أهداف العضو', Icon: BookOpenCheck },
  searchOpportunities: { title: 'بحث عن فرص مناسبة', Icon: Search },
  recommendOpportunities: { title: 'رشّح فرصًا مخصصة', Icon: Sparkles },
  requestEventRegistration: { title: 'جهّز طلب التسجيل للموافقة', Icon: ShieldCheck },
  confirmEventRegistration: { title: 'أكّد التسجيل بموافقة العضو', Icon: CalendarCheck2 },
  analyzeUnmetNeeds: { title: 'حلّل الاحتياجات غير الملبّاة', Icon: BrainCircuit },
  createInitiativeProposal: { title: 'رفع مقترح مبادرة للإدارة', Icon: Lightbulb },
  summarizeMemberFeedback: { title: 'حلّل ملاحظات الأعضاء', Icon: ClipboardList },
};

const OUTCOME_LABELS: Record<AgentActionLog['outcome'], { title: string; className: string }> = {
  executed: {
    title: 'تم التنفيذ',
    className: 'text-[var(--cxa-success-text)] bg-[var(--cxa-surface)] dark:text-[var(--cxa-success-text)] dark:bg-[var(--cxa-ink)]',
  },
  awaiting_confirmation: {
    title: 'طُلبت الموافقة',
    className: 'text-[var(--cxa-error-text)] bg-[var(--cxa-surface)] dark:text-[var(--cxa-amber-text)] dark:bg-[var(--cxa-ink)]',
  },
  declined: {
    title: 'لم يُنفّذ',
    className: 'text-[var(--cxa-error-text)] bg-[var(--cxa-surface)] dark:text-[var(--cxa-lavender)] dark:bg-[var(--cxa-error-soft)]',
  },
  info: {
    title: 'بحث أو تحليل',
    className: 'text-[var(--cxa-indigo)] bg-[var(--cxa-surface)] dark:text-[var(--cxa-lavender)] dark:bg-[var(--cxa-ink)]',
  },
};

function formatTime(timestamp: string): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.valueOf())
    ? '—'
    : date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
}

export function AgentActivityLog({ logs }: { logs: AgentActionLog[] }) {
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [showMore, setShowMore] = useState(false);
  const visible = showMore ? logs.slice(0, 20) : logs.slice(0, 5);

  return (
    <section aria-labelledby="agent-activity-title" className="lg:col-span-7 lammah-card rounded-[var(--cxa-radius-lg)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--cxa-radius-md)] bg-[var(--cxa-surface)] text-[var(--cxa-indigo)] dark:bg-[var(--cxa-ink)] dark:text-[var(--cxa-lavender)]">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <h3 id="agent-activity-title" className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
              سجل نشاط الوكيل الذكي
            </h3>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)]">
              تعرف على ما بحث عنه لمّاح، وما نفّذه، وما احتاج موافقة العضو.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-[var(--cxa-indigo)]/10 bg-[var(--cxa-surface)] px-3 py-1.5 text-[11px] font-semibold text-[var(--cxa-indigo)] dark:bg-[var(--cxa-ink)] dark:text-[var(--cxa-lavender)]">
          {logs.length} عمليات مسجّلة
        </span>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-[var(--cxa-radius-md)] border border-dashed border-[var(--cxa-indigo)]/20 bg-[var(--cxa-paper)] p-7 text-center dark:bg-[var(--cxa-ink)]">
          <Clock3 className="mx-auto h-7 w-7 text-[var(--cxa-indigo)]/70" />
          <p className="mt-2 text-sm font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
            لم يبدأ الوكيل بتنفيذ أي عملية بعد
          </p>
          <p className="mt-1 text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)]">
            جرّب سؤال لمّاح عن فرص مناسبة، وستظهر العمليات المسجّلة هنا.
          </p>
        </div>
      ) : (
        <ol className="space-y-0">
          {visible.map((log) => {
            const meta = ACTIVITY_LABELS[log.toolName] ?? { title: 'نشاط مسجّل للوكيل', Icon: Bot };
            const outcome = OUTCOME_LABELS[log.outcome] ?? OUTCOME_LABELS.info;
            const Icon = meta.Icon;
            const expanded = expandedLogId === log.id;
            return (
              <li key={log.id} className="border-b border-[var(--cxa-ink-text)]/8 py-3.5 last:border-b-0 dark:border-[var(--cxa-gold)]/10">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-indigo)]/10 bg-[var(--cxa-surface)] text-[var(--cxa-indigo)] dark:bg-[var(--cxa-ink)] dark:text-[var(--cxa-lavender)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">{meta.title}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${outcome.className}`}>
                        {outcome.title}
                      </span>
                    </div>
                    <p className="break-words text-xs leading-relaxed text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
                      {log.summary}
                    </p>
                    <button
                      type="button"
                      onClick={() => setExpandedLogId(expanded ? null : log.id)}
                      aria-expanded={expanded}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--cxa-indigo)] hover:text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]"
                    >
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                      {expanded ? 'إخفاء التفاصيل التقنية' : 'عرض التفاصيل التقنية'}
                    </button>
                    {expanded && (
                      <dl className="mt-2 grid gap-2 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-indigo)]/10 bg-[var(--cxa-paper)] p-3 text-[11px] dark:bg-[var(--cxa-ink)] dark:border-white/10">
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">الدالة المستخدمة</dt>
                          <dd dir="ltr" className="font-mono text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">{log.toolName}</dd>
                        </div>
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">النتيجة المسجّلة</dt>
                          <dd className="font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">{outcome.title}</dd>
                        </div>
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">وقت التسجيل</dt>
                          <dd className="text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                            {Number.isNaN(new Date(log.timestamp).valueOf()) ? '—' : new Date(log.timestamp).toLocaleString('ar-SA')}
                          </dd>
                        </div>
                      </dl>
                    )}
                  </div>
                  <time className="shrink-0 pt-1 text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]" dateTime={log.timestamp}>
                    {formatTime(log.timestamp)}
                  </time>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {logs.length > 5 && (
        <button
          type="button"
          onClick={() => setShowMore((value) => !value)}
          className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-indigo)]/15 bg-[var(--cxa-paper)] py-2.5 text-xs font-semibold text-[var(--cxa-indigo)] hover:bg-[var(--cxa-surface)] dark:bg-[var(--cxa-ink)] dark:text-[var(--cxa-lavender)] dark:hover:bg-[var(--cxa-ink)]"
        >
          {showMore ? 'عرض آخر 5 عمليات فقط' : `عرض عمليات إضافية (${Math.min(20, logs.length)})`}
        </button>
      )}
      <p className="text-[11px] leading-relaxed text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
        <CheckCircle2 className="ml-1 inline h-3.5 w-3.5 text-[var(--cxa-success-text)] dark:text-[var(--cxa-success-text)]" />
        سجل شفاف للنموذج التجريبي، ويُعرض بشكل مبسّط دون إخفاء أسماء الأدوات التقنية.
      </p>
    </section>
  );
}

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
    className: 'text-[#267447] bg-[#E7F6EB] dark:text-[#A6E6BA] dark:bg-[#203C2B]',
  },
  awaiting_confirmation: {
    title: 'طُلبت الموافقة',
    className: 'text-[#9B6419] bg-[#FFF0D6] dark:text-[#F6CE8F] dark:bg-[#41311F]',
  },
  declined: {
    title: 'لم يُنفّذ',
    className: 'text-[#A23E43] bg-[#FDE9E8] dark:text-[#FFB5B7] dark:bg-[#44252B]',
  },
  info: {
    title: 'بحث أو تحليل',
    className: 'text-[#3059B5] bg-[#E9EEFF] dark:text-[#AEC5FF] dark:bg-[#252F53]',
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
    <section aria-labelledby="agent-activity-title" className="lg:col-span-7 lammah-card rounded-[24px] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E9EEFF] text-[#2038E2] dark:bg-[#253258] dark:text-[#B7CBFF]">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <h3 id="agent-activity-title" className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
              سجل نشاط الوكيل الذكي
            </h3>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-[#787067] dark:text-[#C8BFB7]">
              تعرف على ما بحث عنه لمّاح، وما نفّذه، وما احتاج موافقة العضو.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-[#2038E2]/10 bg-[#EAF0FF] px-3 py-1.5 text-[11px] font-semibold text-[#3059A8] dark:bg-[#293358] dark:text-[#D5E0FF]">
          {logs.length} عمليات مسجّلة
        </span>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2038E2]/20 bg-[#F7F9FF] p-7 text-center dark:bg-[#252525]">
          <Clock3 className="mx-auto h-7 w-7 text-[#2038E2]/70" />
          <p className="mt-2 text-sm font-semibold text-[#1A1A1A] dark:text-[#FFFAF5]">
            لم يبدأ الوكيل بتنفيذ أي عملية بعد
          </p>
          <p className="mt-1 text-xs text-[#787067] dark:text-[#D8CFC6]">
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
              <li key={log.id} className="border-b border-[#1A1A1A]/8 py-3.5 last:border-b-0 dark:border-[#FFE6D0]/10">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2038E2]/10 bg-[#F0F4FF] text-[#2038E2] dark:bg-[#2E3550] dark:text-[#ABC4FF]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">{meta.title}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${outcome.className}`}>
                        {outcome.title}
                      </span>
                    </div>
                    <p className="break-words text-xs leading-relaxed text-[#524B44] dark:text-[#D8CFC6]">
                      {log.summary}
                    </p>
                    <button
                      type="button"
                      onClick={() => setExpandedLogId(expanded ? null : log.id)}
                      aria-expanded={expanded}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3059B5] hover:text-[#2038E2] dark:text-[#B7CBFF]"
                    >
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                      {expanded ? 'إخفاء التفاصيل التقنية' : 'عرض التفاصيل التقنية'}
                    </button>
                    {expanded && (
                      <dl className="mt-2 grid gap-2 rounded-xl border border-[#2038E2]/10 bg-[#F7F9FF] p-3 text-[11px] dark:bg-[#24293B] dark:border-white/10">
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-[#787067] dark:text-[#AEA7A0]">الدالة المستخدمة</dt>
                          <dd dir="ltr" className="font-mono text-[#2038E2] dark:text-[#C6D5FF]">{log.toolName}</dd>
                        </div>
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-[#787067] dark:text-[#AEA7A0]">النتيجة المسجّلة</dt>
                          <dd className="font-semibold text-[#1A1A1A] dark:text-[#FFFAF5]">{outcome.title}</dd>
                        </div>
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-[#787067] dark:text-[#AEA7A0]">وقت التسجيل</dt>
                          <dd className="text-[#1A1A1A] dark:text-[#FFFAF5]">
                            {Number.isNaN(new Date(log.timestamp).valueOf()) ? '—' : new Date(log.timestamp).toLocaleString('ar-SA')}
                          </dd>
                        </div>
                      </dl>
                    )}
                  </div>
                  <time className="shrink-0 pt-1 text-[11px] text-[#787067] dark:text-[#AEA7A0]" dateTime={log.timestamp}>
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
          className="w-full rounded-xl border border-[#2038E2]/15 bg-[#F8F9FF] py-2.5 text-xs font-semibold text-[#3059B5] hover:bg-[#EAF0FF] dark:bg-[#292C37] dark:text-[#C7D8FF] dark:hover:bg-[#343C54]"
        >
          {showMore ? 'عرض آخر 5 عمليات فقط' : `عرض عمليات إضافية (${Math.min(20, logs.length)})`}
        </button>
      )}
      <p className="text-[11px] leading-relaxed text-[#787067] dark:text-[#AFA59C]">
        <CheckCircle2 className="ml-1 inline h-3.5 w-3.5 text-[#477E5F] dark:text-[#96D9AF]" />
        سجل شفاف للنموذج التجريبي، ويُعرض بشكل مبسّط دون إخفاء أسماء الأدوات التقنية.
      </p>
    </section>
  );
}

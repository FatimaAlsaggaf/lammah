import React, { useMemo, useState } from 'react';
import { Award, Crown, Info, ShieldCheck, Trophy } from 'lucide-react';
import type { LammahDatabase } from '../types/domain';
import { getParticipationLeaderboard, isLeaderboardVisible } from '../services/analytics';
import { MemberAvatar } from './MemberAvatar';

type Period = 'all' | 'last30';

interface Props {
  db: LammahDatabase;
  activeMemberId?: string;
  onVisibilityChange?: (visible: boolean) => void;
}

/**
 * Opt-in leaderboard for verified and awarded participation points.
 * There are no invented ranks, photos, rewards or automatic public profiles.
 */
export function ParticipationLeaderboard({ db, activeMemberId, onVisibilityChange }: Props) {
  const [period, setPeriod] = useState<Period>('all');
  const ranking = useMemo(
    () => getParticipationLeaderboard(db, period === 'last30' ? { lastDays: 30 } : {}),
    [db, period]
  );
  const member = db.members.find((entry) => entry.id === activeMemberId);
  const visible = member ? isLeaderboardVisible(member) : false;
  const ownRank = ranking.find((entry) => entry.memberId === activeMemberId);
  const podium = [ranking[1], ranking[0], ranking[2]].filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  const heights = [96, 144, 80];

  return (
    <section aria-labelledby="participation-leaderboard-heading" className="lammah-card overflow-hidden rounded-[var(--cxa-radius-lg)]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--cxa-line)] bg-[var(--cxa-mist)]/55 px-5 py-5 sm:px-7">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-[var(--cxa-indigo)]">
            <Trophy size={18} aria-hidden="true" />
            <h2 id="participation-leaderboard-heading" className="text-lg font-bold">لوحة المتصدرين</h2>
          </div>
          <p className="text-sm text-[var(--cxa-slate)] leading-relaxed">
            نحتفي بالمشاركة الفعلية والنقاط المكتسبة، وليس بعدد التسجيلات فقط.
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-line)] bg-white p-1" role="group" aria-label="فترة لوحة المتصدرين">
          {([['all', 'الإجمالي'], ['last30', 'آخر 30 يومًا']] as const).map(([value, label]) => (
            <button
              type="button"
              key={value}
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
              className={`min-h-10 rounded-[var(--cxa-radius-sm)] px-3 text-xs font-semibold transition-colors ${period === value ? 'bg-[var(--cxa-indigo)] text-white' : 'text-[var(--cxa-slate)] hover:bg-[var(--cxa-mist)]'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {ranking.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <Award className="mx-auto h-9 w-9 text-[var(--cxa-indigo)]" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-[var(--cxa-ink-text)]">لا توجد نتائج معلنة لهذه الفترة</p>
          <p className="mt-1 text-sm text-[var(--cxa-slate)]">تظهر المشاركات بعد إضافة نقاط معتمدة وموافقة أصحابها على الظهور.</p>
        </div>
      ) : (
        <>
          <div className="mx-auto flex max-w-[560px] items-end justify-center gap-2 px-3 pb-0 pt-8 sm:gap-4 sm:px-8 sm:pt-10" aria-label="المراكز الثلاثة الأولى">
            {podium.map((entry) => {
              const originalIndex = ranking.indexOf(entry);
              const slot = originalIndex === 0 ? 1 : originalIndex === 1 ? 0 : 2;
              const first = slot === 1;
              return (
                <div key={entry.memberId} className="flex min-w-0 flex-1 flex-col items-center">
                  <div className="relative mb-2">
                    <MemberAvatar memberId={entry.memberId} size={first ? 'lg' : 'md'} className="!rounded-full" />
                    <Crown
                      aria-hidden="true"
                      className="absolute -left-2 -top-2 h-5 w-5 rounded-full bg-[var(--cxa-white)] p-0.5 text-[var(--cxa-amber-text)] shadow-sm"
                    />
                  </div>
                  <p className="w-full truncate px-1 text-center text-xs font-bold text-[var(--cxa-ink-text)] sm:text-sm" title={entry.fullName}>{entry.fullName}</p>
                  <p className="mt-1 text-center text-xs tabular-nums text-[var(--cxa-slate)]">{entry.points.toLocaleString('ar-SA')} نقطة</p>
                  <div
                    className={`mt-3 flex w-full flex-col items-center justify-start rounded-t-[var(--cxa-radius-md)] border border-b-0 px-2 pt-3 ${first
                      ? 'border-[var(--cxa-indigo)]/20 bg-[var(--cxa-gold)] text-[var(--cxa-ink)]'
                      : slot === 0 ? 'border-[var(--cxa-line)] bg-[var(--cxa-mist)] text-[var(--cxa-indigo)]'
                      : 'border-[var(--cxa-line)] bg-[var(--cxa-surface)] text-[var(--cxa-amber-text)]'}`}
                    style={{ height: heights[slot] }}
                  >
                    <span className="text-lg font-extrabold tabular-nums" aria-label={`المركز ${entry.rank}`}>{entry.rank}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-[var(--cxa-line)] px-5 py-4 sm:px-7">
            {ranking.length > 3 ? (
              <ol className="divide-y divide-[var(--cxa-line)]" start={4} aria-label="بقية المشاركين">
                {ranking.slice(3).map((entry) => (
                  <li key={entry.memberId} className="flex min-h-16 items-center gap-3 py-3">
                    <span className="w-7 shrink-0 text-center text-sm font-bold tabular-nums text-[var(--cxa-slate)]">{entry.rank}</span>
                    <MemberAvatar memberId={entry.memberId} size="sm" className="!rounded-full" />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--cxa-ink-text)]">{entry.fullName}</span>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-[var(--cxa-indigo)]">{entry.points.toLocaleString('ar-SA')} نقطة</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-center text-xs text-[var(--cxa-slate)]">ستظهر بقية المراكز بعد موافقة أعضاء آخرين واكتسابهم نقاطًا.</p>
            )}
            {ownRank && (
              <p className="mt-3 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-mist)] px-4 py-3 text-sm font-semibold text-[var(--cxa-indigo)]" role="status">
                ترتيبك الحالي بين المشاركين الموافقين: المركز {ownRank.rank} · {ownRank.points} نقطة
              </p>
            )}
          </div>
        </>
      )}

      {member && onVisibilityChange && (
        <div className="border-t border-[var(--cxa-line)] bg-[var(--cxa-paper)] px-5 py-4 sm:px-7">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--cxa-indigo)]"
              checked={visible}
              onChange={(event) => onVisibilityChange(event.target.checked)}
            />
            <span className="min-w-0 text-sm text-[var(--cxa-ink-text)]">
              <strong className="block font-semibold">أوافق على إظهار اسمي ونقاطي في لوحة المتصدرين</strong>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--cxa-slate)]">
                يمكنك إلغاء الموافقة في أي وقت؛ إخفاء الاسم لا يلغي نقاطك أو شهادات الحضور.
              </span>
            </span>
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-start gap-2 border-t border-[var(--cxa-line)] px-5 py-4 text-xs leading-relaxed text-[var(--cxa-slate)] sm:px-7">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cxa-indigo)]" aria-hidden="true" />
        <span>الترتيب بين المشاركين الموافقين فقط، والتعادل في النقاط يعني تعادل المركز. البيانات حاليًا تجريبية ومحفوظة في المتصفح.</span>
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cxa-amber-text)]" aria-hidden="true" />
        <span>تكريم المتصدرين فكرة تقديرية تخضع لاعتماد سياسة رسمية من الجمعية، ولا تتضمن جوائز مالية أو مزايا مضمونة.</span>
      </div>
    </section>
  );
}

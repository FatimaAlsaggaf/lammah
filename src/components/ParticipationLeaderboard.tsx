import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Award, Crown, Info, Trophy } from 'lucide-react';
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
  const reducedMotion = useReducedMotion();
  const ranking = useMemo(
    () => getParticipationLeaderboard(db, period === 'last30' ? { lastDays: 30 } : {}),
    [db, period]
  );
  const member = db.members.find((entry) => entry.id === activeMemberId);
  const visible = member ? isLeaderboardVisible(member) : false;
  const ownRank = ranking.find((entry) => entry.memberId === activeMemberId);
  const podium = [ranking[1], ranking[0], ranking[2]].filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  const heights = { 1: 152, 2: 108, 3: 92 } as const;

  return (
    <section aria-labelledby="participation-leaderboard-heading" className="lammah-card overflow-hidden rounded-[var(--cxa-radius-lg)]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--cxa-line)] bg-[var(--cxa-mist)]/55 px-5 py-5 sm:px-7">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-[var(--cxa-indigo)]">
            <Trophy size={18} aria-hidden="true" />
            <h2 id="participation-leaderboard-heading" className="text-lg font-bold">لوحة المتصدرين</h2>
          </div>
          <p className="text-sm text-[var(--cxa-slate)] leading-relaxed">
            كل مشاركة تترك أثرًا.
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
          <div className="lammah-podium-stage mx-auto flex max-w-[580px] items-end justify-center gap-2 px-3 pb-0 pt-10 sm:gap-4 sm:px-8 sm:pt-12" aria-label="المراكز الثلاثة الأولى">
            {podium.map((entry) => {
              const originalIndex = ranking.indexOf(entry);
              const slot = originalIndex === 0 ? 1 : originalIndex === 1 ? 0 : 2;
              const winner = entry.rank === 1;
              const delay = reducedMotion ? 0 : (winner ? 0.18 : slot === 0 ? 0.06 : 0.3);
              const height = entry.rank === 1 ? heights[1] : entry.rank === 2 ? heights[2] : heights[3];
              const podiumTone = entry.rank === 1 ? 'lammah-podium-first' : entry.rank === 2 ? 'lammah-podium-second' : 'lammah-podium-third';
              return (
                <div key={`${period}-${entry.memberId}`} className="flex min-w-0 flex-1 flex-col items-center">
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, y: 16, scale: .91 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 230, damping: 21, delay: delay + 0.36 }}
                    className="relative mb-2"
                  >
                    <MemberAvatar memberId={entry.memberId} size={winner ? 'lg' : 'md'} className="!rounded-full !ring-[3px] !ring-white" />
                    {winner && <Crown aria-hidden="true" className="absolute -left-2 -top-2 h-6 w-6 -rotate-12 rounded-full bg-white p-1 text-[var(--cxa-amber-text)] shadow-sm" />}
                  </motion.div>
                  <motion.p
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: .35, delay: delay + .48 }}
                    className="w-full truncate px-1 text-center text-xs font-bold text-[var(--cxa-ink-text)] sm:text-sm"
                    title={entry.fullName}
                  >{entry.fullName}</motion.p>
                  <p className="mt-1 text-center text-xs font-semibold tabular-nums text-[var(--cxa-slate)]">{entry.points.toLocaleString('ar-SA')} نقطة</p>
                  <motion.div
                    className={`lammah-podium-step ${podiumTone} mt-3 flex w-full flex-col items-center justify-start rounded-t-[var(--cxa-radius-md)] px-2 pt-3`}
                    style={{ height, transformOrigin: '50% 100%' }}
                    initial={reducedMotion ? false : { scaleY: 0.06, opacity: 0.4 }}
                    animate={{ scaleY: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 19, delay, mass: 1.2 }}
                  >
                    <span className="text-xl font-extrabold tabular-nums" aria-label={`المركز ${entry.rank}`}>{entry.rank}</span>
                  </motion.div>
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
              <p className="text-center text-xs text-[var(--cxa-slate)]">ستظهر أسماء أكثر مع زيادة المشاركات.</p>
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
                يمكنك تغيير قرارك في أي وقت دون فقد نقاطك.
              </span>
            </span>
          </label>
        </div>
      )}

      <details className="group border-t border-[var(--cxa-line)] px-5 py-3 text-xs text-[var(--cxa-slate)] sm:px-7">
        <summary className="inline-flex min-h-9 cursor-pointer items-center gap-2 font-medium text-[var(--cxa-indigo)]">
          <Info className="h-4 w-4" aria-hidden="true" />
          كيف يُحتسب الترتيب؟
        </summary>
        <p className="max-w-2xl pb-2 leading-relaxed">
          يُحتسب الترتيب من نقاط الأنشطة المعتمدة فقط، ويشترك أصحاب الرصيد المتساوي في المركز.
          إظهار الاسم اختياري، وأي تكريم أو مزايا تخضع لسياسة الجمعية عند اعتمادها.
          النتائج المعروضة حاليًا تخص نموذج العرض وليست سجلًا رسميًا للجمعية.
        </p>
      </details>
    </section>
  );
}

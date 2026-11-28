import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, CheckCircle2, Info, ShieldCheck, Sparkles } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import {
  BADGE_TIERS,
  calculateMemberPoints,
  getMemberBadgeTier,
} from '../../services/analytics';
import {
  AnimatedCounter,
  ArchitecturalGridPattern,
  LAMMAH_EASE,
  LammahOrb,
  RadialRingProgress,
} from '../../components/motion/LammahMotion';

export function PointsGamificationPage() {
  const { db, activeMember, setRole, setAdminRoute } = useLammah();

  const memberTransactions = db.pointsTransactions.filter(
    (tx) => tx.memberId === activeMember.id
  );
  const totalPoints = calculateMemberPoints(db.pointsTransactions, activeMember.id);
  const currentTier = getMemberBadgeTier(totalPoints);

  const prevPointsRef = useRef(totalPoints);
  const [recentDelta, setRecentDelta] = useState<number>(0);

  useEffect(() => {
    const diff = totalPoints - prevPointsRef.current;
    prevPointsRef.current = totalPoints;
    if (diff > 0) {
      setRecentDelta(diff);
      const t = window.setTimeout(() => setRecentDelta(0), 4000);
      return () => window.clearTimeout(t);
    }
  }, [totalPoints]);

  const pendingRegistrations = db.registrations.filter(
    (r) =>
      r.memberId === activeMember.id &&
      r.status === 'registered' &&
      !db.attendanceRecords.some((a) => a.registrationId === r.id && a.verified)
  );

  return (
    <div className="space-y-7 sm:space-y-8">
      {/* Signature Charcoal & Electric Blue Membership Crest Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: LAMMAH_EASE }}
        className="lammah-hero-surface rounded-[28px] relative overflow-hidden text-[#FFFAF5] p-6 sm:p-8"
      >
        <ArchitecturalGridPattern />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 w-80 h-80 rounded-full bg-[#2038E2]/25 blur-3xl"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-3">
              <LammahOrb state="idle" size="sm" />
              <p className="text-xs font-semibold text-[#FFE6D0]">
                برنامج تقدير المشاركة الرمزي · {activeMember.membershipTier}
              </p>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-2xl sm:text-3xl font-bold">
                رصيدك الموثق:{' '}
                <span className="font-mono text-[#007BFF]">
                  <AnimatedCounter value={totalPoints} />
                </span>{' '}
                نقطة
              </h2>
              <AnimatePresence>
                {recentDelta > 0 && (
                  <motion.span
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A00]"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>+{recentDelta} نقطة جديدة</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <p className="text-sm text-[#D8CFC6] leading-relaxed max-w-xl">
              مستواك التقديري الحالي: <strong className="text-[#FFFAF5]">{currentTier.title}</strong>.
              تعكس النقاط حضورك الفعلي المعتمد ومساهماتك التطوعية وملاحظاتك التطويرية، وهي للتقدير
              الرمزي فقط ولا تمثل مكافآت مالية أو خصومات معتمدة.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white/[0.06] border border-[#FFE6D0]/15 p-5 backdrop-blur-md flex items-center gap-5">
              <RadialRingProgress
                percent={
                  currentTier.nextTierPoints
                    ? Math.min(100, Math.round((totalPoints / currentTier.nextTierPoints) * 100))
                    : 100
                }
                size={92}
                strokeWidth={7}
                trackColor="rgba(255,230,208,0.16)"
                gradientId="gamificationCrestRing"
                fromColor="#007BFF"
                toColor="#FF5A00"
                label={`${
                  currentTier.nextTierPoints
                    ? Math.min(100, Math.round((totalPoints / currentTier.nextTierPoints) * 100))
                    : 100
                }%`}
                sublabel="للمستوى التالي"
                labelClassName="text-base font-bold text-[#FFFAF5]"
              />
              <div className="min-w-0 space-y-1.5">
                <p className="text-xs font-semibold text-[#FFE6D0]">مسار التقدم الحالي</p>
                <p className="text-base font-bold text-[#FFFAF5]">{currentTier.title}</p>
                <p className="text-xs text-[#D8CFC6] leading-relaxed tabular-nums">
                  {currentTier.nextTierPoints
                    ? `تحتاج ${currentTier.pointsRemaining} نقطة إضافية للوصول إلى ${currentTier.nextTierPoints} نقطة.`
                    : 'تهانينا! حققت أعلى مستوى تقديري متاح في النموذج الأولي.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Pending Attendance Clarification Banner */}
      {pendingRegistrations.length > 0 && (
        <section className="lammah-card rounded-2xl p-5 border-[#2038E2]/25 dark:border-[#007BFF]/35 bg-[#FFE6D0]/55 dark:bg-[#2B2B2B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[#2038E2] dark:text-[#007BFF] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                لديك {pendingRegistrations.length} تسجيلات تجريبية بانتظار اعتماد الحضور
              </h3>
              <p className="text-xs text-[#524B44] dark:text-[#D8CFC6] mt-1 leading-relaxed">
                التسجيل في فعالية لا يمنح نقاطًا تلقائيًا. يمكنك الانتقال إلى حساب الإدارة التجريبي
                واعتماد الحضور لمشاهدة تحديث رصيدك فورًا.
              </p>
            </div>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setRole('admin');
              setAdminRoute('gamification');
            }}
            className="px-4 py-2.5 rounded-xl bg-[#2038E2] text-[#FFFAF5] text-xs font-semibold hover:bg-[#192EC2] whitespace-nowrap shrink-0"
          >
            اعتماد الحضور من لوحة الإدارة
          </motion.button>
        </section>
      )}

      {/* Connected Milestone Tier Rail */}
      <section className="lammah-card rounded-[24px] p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
              مسار مستويات وشارات التقدير الرمزية
            </h3>
            <p className="text-xs text-[#787067] dark:text-[#D8CFC6] mt-0.5">
              يتدرّج تقدير مشاركتك تلقائيًا عبر 4 مستويات مع كل نشاط معتمد
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-[#2038E2] dark:text-[#007BFF] tabular-nums">
            {totalPoints} نقطة
          </span>
        </div>

        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGE_TIERS.map((tier, idx) => {
            const achieved = totalPoints >= tier.minPoints;
            const isCurrent = currentTier.level === tier.level;
            return (
              <div
                key={tier.level}
                className={`relative rounded-2xl p-5 border transition-all ${
                  isCurrent
                    ? 'bg-[#FFE6D0]/65 dark:bg-[#2038E2]/20 border-[#2038E2] dark:border-[#007BFF] shadow-sm'
                    : achieved
                      ? 'bg-[#FFFAF5] dark:bg-[#2B2B2B] border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12'
                      : 'bg-[#FFFAF5]/60 dark:bg-[#1E1E1E] border-[#1A1A1A]/8 dark:border-[#FFE6D0]/8 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isCurrent
                        ? 'bg-[#2038E2] text-[#FFFAF5] shadow-sm'
                        : achieved
                          ? 'bg-[#FFE6D0] dark:bg-[#FF5A00]/20 text-[#FF5A00]'
                          : 'bg-[#1A1A1A]/8 dark:bg-[#2B2B2B] text-[#787067]'
                    }`}
                  >
                    <Award className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#787067] dark:text-[#9E958C] tabular-nums">
                    0{idx + 1} · {tier.minPoints}+
                  </span>
                </div>
                <p className="text-sm font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">{tier.title}</p>
                <p
                  className={`text-xs mt-1 font-medium tabular-nums ${
                    isCurrent
                      ? 'text-[#2038E2] dark:text-[#007BFF]'
                      : achieved
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-[#787067] dark:text-[#9E958C]'
                  }`}
                >
                  {isCurrent
                    ? 'مستواك الحالي'
                    : achieved
                      ? 'تم تحقيق المستوى'
                      : `متبقي ${tier.minPoints - totalPoints} نقطة`}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ledger & Active Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 lammah-card rounded-[24px] p-6">
          <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5] mb-4">
            سجل اكتساب النقاط الموثق
          </h3>
          {memberTransactions.length === 0 ? (
            <p className="text-sm text-[#787067] dark:text-[#D8CFC6] py-8 text-center">
              لا توجد نقاط مكتسبة بعد. ستظهر هنا فور اعتماد حضورك للفعاليات أو مشاركتك التطوعية.
            </p>
          ) : (
            <ul className="divide-y divide-[#1A1A1A]/8 dark:divide-[#FFE6D0]/10">
              {memberTransactions.map((tx) => (
                <li
                  key={tx.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#FFFAF5]">
                      {tx.reason}
                    </p>
                    <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-0.5 tabular-nums">
                      {new Date(tx.createdAt).toLocaleDateString('ar-SA', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <span className="text-sm font-bold font-mono tabular-nums text-[#FF5A00] shrink-0">
                    +{tx.points}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-5 lammah-card rounded-[24px] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2038E2] dark:text-[#007BFF]" />
            <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
              قواعد النقاط التجريبية الحالية
            </h3>
          </div>
          <p className="text-xs text-[#787067] dark:text-[#D8CFC6] leading-relaxed">
            القيم أدناه قابلة للتعديل من لوحة الإدارة، مع منع احتساب النقاط المكررة لنفس النشاط.
          </p>
          <ul className="divide-y divide-[#1A1A1A]/8 dark:divide-[#FFE6D0]/10">
            {db.pointsRules.map((rule) => (
              <li
                key={rule.key}
                className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#FFFAF5] flex items-center gap-1.5">
                    {rule.enabled && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    <span>{rule.label}</span>
                  </p>
                  <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-0.5 leading-relaxed">
                    {rule.description}
                  </p>
                </div>
                <span className="text-xs font-bold font-mono tabular-nums text-[#2038E2] dark:text-[#007BFF] shrink-0">
                  {rule.enabled ? `${rule.points} نقطة` : 'معطّل'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

import React from 'react';
import { motion } from 'motion/react';
import { CalendarDays, CheckCircle2, Edit3, Mail, MapPin, Target, User } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { OFFICIAL_MEMBERSHIP_PLANS, OFFICIAL_MEMBERSHIP_SOURCE } from '../../services/associationKnowledge';
import { calculateMemberPoints, getMemberBadgeTier } from '../../services/analytics';
import {
  AnimatedCounter,
  LAMMAH_EASE,
  StaggerCard,
  StaggerGrid,
} from '../../components/motion/LammahMotion';

export function MemberProfilePage() {
  const { db, activeMember, setOnboardingOpen, cancelRegistration } = useLammah();

  const memberGoals = db.memberGoals.filter((g) => g.memberId === activeMember.id);
  const memberRegistrations = db.registrations.filter(
    (r) => r.memberId === activeMember.id && r.status === 'registered'
  );
  const memberAttendances = db.attendanceRecords.filter(
    (a) => a.memberId === activeMember.id && a.verified
  );
  const points = calculateMemberPoints(db.pointsTransactions, activeMember.id);
  const tier = getMemberBadgeTier(points);

  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: LAMMAH_EASE }}
        className="lammah-card rounded-[var(--cxa-radius-md)] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-[var(--cxa-radius-md)] bg-[var(--cxa-ink)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-gold)]/20 text-[var(--cxa-white)] flex items-center justify-center shrink-0 shadow-sm">
            <User className="w-7 h-7 text-[var(--cxa-gold)]" />
          </div>
          <div>
            <p className="text-xs text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] font-semibold">
              {activeMember.membershipTier}
            </p>
            <h2 className="text-xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-0.5">
              {activeMember.fullName}
            </h2>
            <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
              {activeMember.jobTitle} · {activeMember.organization}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {activeMember.city}
              </span>
              <span className="flex items-center gap-1 font-mono">
                <Mail className="w-3.5 h-3.5" />
                {activeMember.email}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-sm border-t md:border-t-0 pt-4 md:pt-0 border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12">
          <div>
            <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">تاريخ الانضمام</p>
            <p className="font-mono tabular-nums font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-0.5">
              {activeMember.joinedAt}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">تاريخ التجديد القادم</p>
            <p className="font-mono tabular-nums font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-0.5">
              {activeMember.renewalDate}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">المستوى والنقاط</p>
            <p className="font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] mt-0.5">
              {tier.title} (<AnimatedCounter value={points} /> نقطة)
            </p>
          </div>
        </div>
      </motion.section>

      <section className="lammah-card rounded-[var(--cxa-radius-md)] p-5 sm:p-6" aria-label="فئات عضوية الجمعية">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[var(--cxa-ink-text)]">فئات العضوية في الجمعية</h3>
            <p className="mt-1 text-xs text-[var(--cxa-slate)]">الأسعار المنشورة رسميًا، ويتم تأكيدها عند تقديم الطلب.</p>
          </div>
          <a href={OFFICIAL_MEMBERSHIP_SOURCE} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] px-4 text-xs font-bold text-white hover:opacity-90">
            صفحة العضويات الرسمية ↗
          </a>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {OFFICIAL_MEMBERSHIP_PLANS.map(plan => (
            <div key={plan.slug} className="rounded-[var(--cxa-radius-md)] border border-[var(--cxa-line)] bg-[var(--cxa-surface)]/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--cxa-indigo)]">{plan.name}</span>
                {activeMember.membershipTier === plan.name && (
                  <span className="rounded-full bg-[var(--cxa-mist)] px-2 py-0.5 text-[10px] font-semibold text-[var(--cxa-indigo)]">حساب العرض</span>
                )}
              </div>
              <p className="mt-3 text-lg font-bold tabular-nums text-[var(--cxa-ink-text)]">
                {plan.priceSar.toLocaleString('ar-SA')} <span className="text-xs font-medium text-[var(--cxa-slate)]">ر.س / سنة</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--cxa-slate)]">{plan.perks.slice(0, 2).join(' · ')}</p>
            </div>
          ))}
        </div>
      </section>

      <StaggerGrid className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Goals & Interests */}
        <StaggerCard className="lg:col-span-6 lammah-card rounded-[var(--cxa-radius-md)] p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]" />
              <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                الأهداف والاهتمامات
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-lavender)] dark:hover:text-[var(--cxa-gold)]"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>تعديل</span>
            </button>
          </div>

          <div>
            <p className="text-xs font-semibold text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mb-1.5">
              المجالات المختارة:
            </p>
            <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] leading-relaxed">
              {activeMember.interests.length > 0
                ? activeMember.interests.join(' · ')
                : 'لم يتم تحديد مجالات بعد.'}
            </p>
          </div>

          <div className="pt-4 border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 space-y-3">
            <p className="text-xs font-semibold text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
              الأهداف التفصيلية:
            </p>
            {memberGoals.length === 0 ? (
              <p className="text-sm text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
                لا توجد أهداف مسجلة بعد.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--cxa-ink-text)]/8 dark:divide-[var(--cxa-gold)]/10">
                {memberGoals.map((goal) => (
                  <li key={goal.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                      {goal.title}
                    </p>
                    {goal.customDescription && (
                      <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-1">
                        {goal.customDescription}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </StaggerCard>

        {/* Registrations & Verified Attendance */}
        <StaggerCard className="lg:col-span-6 lammah-card rounded-[var(--cxa-radius-md)] p-6 space-y-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[var(--cxa-amber-text)]" />
            <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
              سجل التسجيلات والحضور التجريبي
            </h3>
          </div>

          {memberRegistrations.length === 0 ? (
            <p className="text-sm text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] py-6 text-center">
              لا توجد تسجيلات نشطة في الفعاليات حتى الآن.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--cxa-ink-text)]/8 dark:divide-[var(--cxa-gold)]/10">
              {memberRegistrations.map((reg) => {
                const opp = db.opportunities.find((o) => o.id === reg.opportunityId);
                const verified = memberAttendances.some((a) => a.registrationId === reg.id);
                return (
                  <li
                    key={reg.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                        {opp?.title ?? 'فعالية'}
                      </p>
                      <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-0.5 tabular-nums">
                        {opp?.date} · {opp?.attendanceMode} ·{' '}
                        {verified ? 'تم اعتماد الحضور' : 'بانتظار اعتماد الحضور'}
                      </p>
                    </div>
                    {verified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>معتمد</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => cancelRegistration(reg.id)}
                        className="text-xs font-medium text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] hover:underline whitespace-nowrap shrink-0"
                      >
                        إلغاء
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </StaggerCard>
      </StaggerGrid>
    </div>
  );
}

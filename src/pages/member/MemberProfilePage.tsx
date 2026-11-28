import React from 'react';
import { motion } from 'motion/react';
import { CalendarDays, CheckCircle2, Edit3, Mail, MapPin, Target, User } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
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
        className="lammah-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#1A1A1A] dark:bg-[#2B2B2B] border border-[#FFE6D0]/20 text-[#FFFAF5] flex items-center justify-center shrink-0 shadow-sm">
            <User className="w-7 h-7 text-[#FFE6D0]" />
          </div>
          <div>
            <p className="text-xs text-[#2038E2] dark:text-[#66B2FF] font-semibold">
              {activeMember.membershipTier}
            </p>
            <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#FFFAF5] mt-0.5">
              {activeMember.fullName}
            </h2>
            <p className="text-sm text-[#524B44] dark:text-[#D8CFC6]">
              {activeMember.jobTitle} · {activeMember.organization}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#787067] dark:text-[#9E958C] mt-2">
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

        <div className="flex flex-wrap gap-6 text-sm border-t md:border-t-0 pt-4 md:pt-0 border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12">
          <div>
            <p className="text-xs text-[#787067] dark:text-[#9E958C]">تاريخ الانضمام</p>
            <p className="font-mono tabular-nums font-semibold text-[#1A1A1A] dark:text-[#FFFAF5] mt-0.5">
              {activeMember.joinedAt}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#787067] dark:text-[#9E958C]">تاريخ التجديد القادم</p>
            <p className="font-mono tabular-nums font-semibold text-[#1A1A1A] dark:text-[#FFFAF5] mt-0.5">
              {activeMember.renewalDate}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#787067] dark:text-[#9E958C]">المستوى والنقاط</p>
            <p className="font-semibold text-[#2038E2] dark:text-[#66B2FF] mt-0.5">
              {tier.title} (<AnimatedCounter value={points} /> نقطة)
            </p>
          </div>
        </div>
      </motion.section>

      <StaggerGrid className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Goals & Interests */}
        <StaggerCard className="lg:col-span-6 lammah-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-[#2038E2] dark:text-[#007BFF]" />
              <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                الأهداف والاهتمامات
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2038E2] dark:text-[#66B2FF] hover:text-[#192EC2] dark:hover:text-[#FFE6D0]"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>تعديل</span>
            </button>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#787067] dark:text-[#9E958C] mb-1.5">
              المجالات المختارة:
            </p>
            <p className="text-sm text-[#1A1A1A] dark:text-[#D8CFC6] leading-relaxed">
              {activeMember.interests.length > 0
                ? activeMember.interests.join(' · ')
                : 'لم يتم تحديد مجالات بعد.'}
            </p>
          </div>

          <div className="pt-4 border-t border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 space-y-3">
            <p className="text-xs font-semibold text-[#787067] dark:text-[#9E958C]">
              الأهداف التفصيلية:
            </p>
            {memberGoals.length === 0 ? (
              <p className="text-sm text-[#787067] dark:text-[#9E958C]">
                لا توجد أهداف مسجلة بعد.
              </p>
            ) : (
              <ul className="divide-y divide-[#1A1A1A]/8 dark:divide-[#FFE6D0]/10">
                {memberGoals.map((goal) => (
                  <li key={goal.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#FFFAF5]">
                      {goal.title}
                    </p>
                    {goal.customDescription && (
                      <p className="text-xs text-[#524B44] dark:text-[#D8CFC6] mt-1">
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
        <StaggerCard className="lg:col-span-6 lammah-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#FF5A00]" />
            <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
              سجل التسجيلات والحضور التجريبي
            </h3>
          </div>

          {memberRegistrations.length === 0 ? (
            <p className="text-sm text-[#787067] dark:text-[#9E958C] py-6 text-center">
              لا توجد تسجيلات نشطة في الفعاليات حتى الآن.
            </p>
          ) : (
            <ul className="divide-y divide-[#1A1A1A]/8 dark:divide-[#FFE6D0]/10">
              {memberRegistrations.map((reg) => {
                const opp = db.opportunities.find((o) => o.id === reg.opportunityId);
                const verified = memberAttendances.some((a) => a.registrationId === reg.id);
                return (
                  <li
                    key={reg.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#FFFAF5]">
                        {opp?.title ?? 'فعالية'}
                      </p>
                      <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-0.5 tabular-nums">
                        {opp?.date} · {opp?.attendanceMode} ·{' '}
                        {verified ? 'تم اعتماد الحضور' : 'بانتظار اعتماد الحضور'}
                      </p>
                    </div>
                    {verified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2038E2] dark:text-[#66B2FF] shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>معتمد</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => cancelRegistration(reg.id)}
                        className="text-xs font-medium text-[#C24100] dark:text-[#FF8A4C] hover:underline whitespace-nowrap shrink-0"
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

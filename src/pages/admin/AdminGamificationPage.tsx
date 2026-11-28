import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle2, ShieldCheck, Sliders } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { calculateMemberPoints } from '../../services/analytics';
import type { PointsRuleKey } from '../../types/domain';
import { AnimatedCounter } from '../../components/motion/LammahMotion';

export function AdminGamificationPage() {
  const { db, verifyAttendance, updatePointsRule } = useLammah();
  const [editingRuleValues, setEditingRuleValues] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const r of db.pointsRules) {
      map[r.key] = r.points;
    }
    return map;
  });

  const activeRegistrations = db.registrations.filter((r) => r.status === 'registered');

  const isRegistrationVerified = (registrationId: string) =>
    db.attendanceRecords.some((a) => a.registrationId === registrationId && a.verified);

  const handleSaveRule = (ruleKey: PointsRuleKey, enabled: boolean) => {
    const val = editingRuleValues[ruleKey] ?? 0;
    updatePointsRule(ruleKey, val, enabled);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
          اعتماد الحضور وقواعد نقاط المشاركة
        </h2>
        <p className="text-sm text-[#524B44] dark:text-[#D8CFC6] mt-1">
          لا تُحتسب نقاط حضور لأي عضو بمجرد التسجيل؛ تُمنح النقاط فقط بعد اعتماد الإدارة لحضوره
          الفعلي هنا، مع منع التكرار تلقائيًا.
        </p>
      </div>

      {/* Attendance Verification Table */}
      <section className="lammah-card rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2038E2] dark:text-[#007BFF]" />
            <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
              قائمة التسجيلات واعتماد الحضور التجريبي
            </h3>
          </div>
          <span className="text-xs text-[#787067] dark:text-[#9E958C] tabular-nums">
            {activeRegistrations.length} تسجيل نشط
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#FFFDF9] dark:bg-[#1E1E1E] border-b border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 text-xs text-[#787067] dark:text-[#9E958C]">
              <tr>
                <th className="py-3.5 px-4 font-semibold">العضو</th>
                <th className="py-3.5 px-4 font-semibold">الفعالية</th>
                <th className="py-3.5 px-4 font-semibold">نوع النقاط</th>
                <th className="py-3.5 px-4 font-semibold">رصيد العضو الحالي</th>
                <th className="py-3.5 px-4 font-semibold">حالة الحضور</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]/8 dark:divide-[#FFE6D0]/10">
              {activeRegistrations.map((reg) => {
                const member = db.members.find((m) => m.id === reg.memberId);
                const opp = db.opportunities.find((o) => o.id === reg.opportunityId);
                const verified = isRegistrationVerified(reg.id);
                const rule = db.pointsRules.find(
                  (r) => r.key === (opp?.pointsRewardType ?? 'event_attendance')
                );
                const memberPts = calculateMemberPoints(db.pointsTransactions, reg.memberId);

                return (
                  <tr
                    key={reg.id}
                    className="hover:bg-[#FFE6D0]/25 dark:hover:bg-[#2B2B2B]/70 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#1A1A1A] dark:text-[#FFFAF5]">
                        {member?.fullName ?? reg.memberId}
                      </p>
                      <p className="text-xs text-[#787067] dark:text-[#9E958C]">{member?.city}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-medium text-[#1A1A1A] dark:text-[#D8CFC6]">
                        {opp?.title ?? reg.opportunityId}
                      </p>
                      <p className="text-xs text-[#787067] dark:text-[#9E958C] tabular-nums">
                        {opp?.date}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#524B44] dark:text-[#D8CFC6] whitespace-nowrap">
                      {rule?.label} ({rule?.enabled ? `${rule.points} نقطة` : 'معطّل'})
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#2038E2] dark:text-[#66B2FF] whitespace-nowrap">
                      <AnimatedCounter value={memberPts} /> نقطة
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {verified ? (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007BFF] dark:text-[#66B2FF]"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>تم اعتماد الحضور</span>
                        </motion.span>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => verifyAttendance(reg.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2038E2] hover:bg-[#192EC2] text-[#FFFAF5] text-xs font-semibold transition-colors"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>اعتماد الحضور ومنح النقاط</span>
                        </motion.button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Configurable Demo Points Rules */}
      <section className="lammah-card rounded-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#FF5A00]" />
            <div>
              <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                قواعد احتساب النقاط القابلة للتعديل (إعدادات DEMO)
              </h3>
              <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-0.5">
                هذه القيم إعدادات عرض تجريبية للتقدير الرمزي وليست سياسة رسمية معتمدة من الجمعية.
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#1A1A1A]/8 dark:divide-[#FFE6D0]/10">
          {db.pointsRules.map((rule) => (
            <div
              key={rule.key}
              className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">{rule.label}</p>
                <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-0.5">
                  {rule.description}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <label className="flex items-center gap-1.5 text-xs text-[#524B44] dark:text-[#D8CFC6] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={(e) => handleSaveRule(rule.key, e.target.checked)}
                    className="rounded border-[#1A1A1A]/20 dark:border-[#FFE6D0]/20 text-[#2038E2] focus:ring-[#2038E2]"
                  />
                  <span>مفعّل</span>
                </label>

                <input
                  type="number"
                  min={0}
                  max={200}
                  aria-label={`قيمة نقاط ${rule.label}`}
                  value={editingRuleValues[rule.key] ?? rule.points}
                  onChange={(e) =>
                    setEditingRuleValues((prev) => ({
                      ...prev,
                      [rule.key]: Number(e.target.value),
                    }))
                  }
                  className="w-20 rounded-lg border border-[#1A1A1A]/15 dark:border-[#FFE6D0]/18 bg-white dark:bg-[#2B2B2B] px-2.5 py-1.5 text-sm font-mono tabular-nums text-center text-[#1A1A1A] dark:text-[#FFFAF5]"
                />

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSaveRule(rule.key, rule.enabled)}
                  className="px-3 py-1.5 rounded-lg bg-[#1A1A1A] dark:bg-[#2038E2] text-[#FFFAF5] text-xs font-semibold hover:bg-[#2B2B2B] dark:hover:bg-[#192EC2] whitespace-nowrap transition-colors"
                >
                  حفظ القاعدة
                </motion.button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

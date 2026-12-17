import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle2, ShieldCheck, Sliders, Plus } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { calculateMemberPoints } from '../../services/analytics';
import { ParticipationLeaderboard } from '../../components/ParticipationLeaderboard';
import type { PointsRuleKey } from '../../types/domain';
import { createCustomPointsRule, awardCustomParticipationPoints } from '../../services/repository';
import { PortalSelect } from '../../components/PortalControls';
import { AnimatedCounter } from '../../components/motion/LammahMotion';

export function AdminGamificationPage() {
  const { db, verifyAttendance, updatePointsRule, commitDb, showToast } = useLammah();
 const [adding,setAdding]=useState(false),[label,setLabel]=useState(''),[description,setDescription]=useState(''),[newPoints,setNewPoints]=useState(5);
 const [grantRule,setGrantRule]=useState(''),[grantMember,setGrantMember]=useState(''),[reference,setReference]=useState('');
 const customRules=db.pointsRules.filter(r=>r.key.startsWith('custom_')&&r.enabled);
 const saveNew=(e:React.FormEvent)=>{e.preventDefault();try{commitDb(createCustomPointsRule(db,label,description,newPoints));setAdding(false);setLabel('');setDescription('');showToast('تمت إضافة قاعدة المشاركة.')}catch(err){showToast(err instanceof Error?err.message:'تعذرت الإضافة.','error')}};
 const grant=(e:React.FormEvent)=>{e.preventDefault();try{commitDb(awardCustomParticipationPoints(db,grantMember,grantRule as PointsRuleKey,reference));setReference('');showToast('تم اعتماد النقاط وإضافتها للعضو.')}catch(err){showToast(err instanceof Error?err.message:'تعذر منح النقاط.','error')}};

  const [editingRuleValues, setEditingRuleValues] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const r of db.pointsRules) {
      map[r.key] = r.points;
    }
    return map;
  });

  const [eventFilter,setEventFilter]=useState('all');
  const [attendanceFilter,setAttendanceFilter]=useState('all');
  const activeRegistrations = db.registrations.filter((r) => r.status === 'registered');
  const eventRegistrations=activeRegistrations.filter(r=>eventFilter==='all'||r.opportunityId===eventFilter);
  const verifiedCount=eventRegistrations.filter(r=>db.attendanceRecords.some(a=>a.registrationId===r.id&&a.verified)).length;
  const visibleRegistrations=eventRegistrations.filter(r=>attendanceFilter==='all'||(attendanceFilter==='verified')===db.attendanceRecords.some(a=>a.registrationId===r.id&&a.verified));

  const isRegistrationVerified = (registrationId: string) =>
    db.attendanceRecords.some((a) => a.registrationId === registrationId && a.verified);

  const handleSaveRule = (ruleKey: PointsRuleKey, enabled: boolean) => {
    const val = editingRuleValues[ruleKey] ?? db.pointsRules.find(r=>r.key===ruleKey)?.points ?? 0;
    updatePointsRule(ruleKey, val, enabled);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
          اعتماد الحضور وقواعد نقاط المشاركة
        </h2>

      </div>

      <ParticipationLeaderboard db={db} />

      {/* Attendance Verification Table */}
      <section className="lammah-card rounded-[var(--cxa-radius-md)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]" />
            <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
              قائمة التسجيلات واعتماد الحضور
            </h3>
          </div>
          <span className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] tabular-nums">
            {visibleRegistrations.length} تسجيل معروض
          </span>
        </div>

        <div className="px-4 sm:px-6 py-4 border-b border-[var(--cxa-line)] space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr] gap-3">
            <label className="block text-xs font-bold">الفعالية<PortalSelect className="mt-1" value={eventFilter} onChange={e=>setEventFilter(e.target.value)}><option value="all">جميع الفعاليات</option>{db.opportunities.filter(o=>o.status==='published'||activeRegistrations.some(r=>r.opportunityId===o.id)).map(o=><option key={o.id} value={o.id}>{o.title} · {o.date}</option>)}</PortalSelect></label>
            <label className="block text-xs font-bold">حالة الحضور<PortalSelect className="mt-1" value={attendanceFilter} onChange={e=>setAttendanceFilter(e.target.value)}><option value="all">جميع الحالات</option><option value="pending">بانتظار الاعتماد</option><option value="verified">حضور معتمد</option></PortalSelect></label>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">{[{label:'المسجلون',value:eventRegistrations.length},{label:'الحضور المعتمد',value:verifiedCount},{label:'بانتظار الاعتماد',value:eventRegistrations.length-verifiedCount}].map(item=><div key={item.label} className="rounded-xl bg-[var(--cxa-mist)]/45 py-3 px-2"><b className="block text-xl tabular-nums text-[var(--cxa-indigo)]">{item.value}</b><span className="text-xs">{item.label}</span></div>)}</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] border-b border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
              <tr>
                <th className="py-3.5 px-4 font-semibold">العضو</th>
                <th className="py-3.5 px-4 font-semibold">الفعالية</th>
                <th className="py-3.5 px-4 font-semibold">نوع النقاط</th>
                <th className="py-3.5 px-4 font-semibold">رصيد العضو الحالي</th>
                <th className="py-3.5 px-4 font-semibold">حالة الحضور</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--cxa-ink-text)]/8 dark:divide-[var(--cxa-gold)]/10">
              {visibleRegistrations.length===0&&<tr><td colSpan={5} className="p-7 text-center text-sm text-[var(--cxa-slate)]">لا توجد تسجيلات تطابق الفلاتر المحددة.</td></tr>}
              {visibleRegistrations.map((reg) => {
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
                    className="hover:bg-[var(--cxa-mist)]/25 dark:hover:bg-[var(--cxa-ink)]/70 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                        {member?.fullName ?? reg.memberId}
                      </p>
                      <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">{member?.city}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-medium text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
                        {opp?.title ?? reg.opportunityId}
                      </p>
                      <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] tabular-nums">
                        {opp?.date}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] whitespace-nowrap">
                      {rule?.label} ({rule?.enabled ? `${rule.points} نقطة` : 'معطّل'})
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] whitespace-nowrap">
                      <AnimatedCounter value={memberPts} /> نقطة
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {verified ? (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>تم اعتماد الحضور</span>
                        </motion.span>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => verifyAttendance(reg.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-xs font-semibold transition-colors"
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
      <section className="lammah-card rounded-[var(--cxa-radius-md)] p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[var(--cxa-amber-text)]" />
            <div>
              <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                إعدادات نقاط المشاركة
              </h3>
              <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-0.5">
                إدارة قواعد مكافآت المشاركة.
              </p>
            </div>
          </div>
        </div>

        <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--cxa-mist)] px-4 text-sm font-bold text-[var(--cxa-indigo)]" onClick={()=>setAdding(v=>!v)}><Plus className="h-4 w-4"/> إضافة قاعدة نقاط</button>
        {adding&&<form onSubmit={saveNew} className="rounded-xl border border-[var(--cxa-line)] p-3 sm:p-4 space-y-3"><label className="block text-xs font-semibold">اسم النشاط<input className="lammah-custom-field" required maxLength={80} value={label} onChange={e=>setLabel(e.target.value)} placeholder="مثل: مشاركة المعرفة"/></label><label className="block text-xs font-semibold">وصف القاعدة<input className="lammah-custom-field" maxLength={160} value={description} onChange={e=>setDescription(e.target.value)}/></label><label className="block text-xs font-semibold">النقاط<input className="lammah-custom-field" type="number" min={1} max={500} required value={newPoints} onChange={e=>setNewPoints(Number(e.target.value))}/></label><button className="min-h-10 rounded-xl bg-[var(--cxa-indigo)] px-4 text-xs font-bold text-white" type="submit">حفظ القاعدة</button></form>}
        {customRules.length>0&&<form onSubmit={grant} className="rounded-xl bg-[var(--cxa-mist)]/35 p-3 sm:p-4 space-y-3"><h4 className="text-sm font-bold">منح نقاط مشاركة إضافية</h4><label className="block text-xs">العضو<PortalSelect value={grantMember} onChange={e=>setGrantMember(e.target.value)}><option value="">اختر العضو</option>{db.members.map(m=><option key={m.id} value={m.id}>{m.fullName}</option>)}</PortalSelect></label><label className="block text-xs">القاعدة<PortalSelect value={grantRule} onChange={e=>setGrantRule(e.target.value)}><option value="">اختر القاعدة</option>{customRules.map(r=><option key={r.key} value={r.key}>{r.label} ({r.points})</option>)}</PortalSelect></label><label className="block text-xs">مرجع المشاركة الفعلي<input className="lammah-custom-field" required maxLength={120} value={reference} onChange={e=>setReference(e.target.value)} placeholder="اسم النشاط أو رقم المرجع"/></label><button type="submit" disabled={!grantMember||!grantRule||!reference.trim()} className="min-h-11 rounded-xl bg-[var(--cxa-indigo)] px-4 text-xs font-bold text-white disabled:opacity-40">اعتماد ومنح النقاط</button></form>}
        <div className="divide-y divide-[var(--cxa-ink-text)]/8 dark:divide-[var(--cxa-gold)]/10">
          {db.pointsRules.map((rule) => (
            <div
              key={rule.key}
              className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">{rule.label}</p>
                <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-0.5">
                  {rule.description}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <label className="flex items-center gap-1.5 text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={(e) => handleSaveRule(rule.key, e.target.checked)}
                    className="rounded border-[var(--cxa-ink-text)]/20 dark:border-[var(--cxa-gold)]/20 text-[var(--cxa-indigo)] focus:ring-[var(--cxa-indigo)]"
                  />
                  <span>مفعّل</span>
                </label>

                <input
                  type="number"
                  min={0}
                  max={500}
                  aria-label={`قيمة نقاط ${rule.label}`}
                  value={editingRuleValues[rule.key] ?? rule.points}
                  onChange={(e) =>
                    setEditingRuleValues((prev) => ({
                      ...prev,
                      [rule.key]: Number(e.target.value),
                    }))
                  }
                  className="w-20 rounded-lg border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-2.5 py-1.5 text-sm font-mono tabular-nums text-center text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]"
                />

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSaveRule(rule.key, rule.enabled)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--cxa-ink)] dark:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-xs font-semibold hover:bg-[var(--cxa-ink)] dark:hover:bg-[var(--cxa-indigo)] whitespace-nowrap transition-colors"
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

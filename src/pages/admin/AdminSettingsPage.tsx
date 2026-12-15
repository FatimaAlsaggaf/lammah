import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Database, RotateCcw, Save, Settings } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';

export function AdminSettingsPage() {
  const { db, saveSettings, resetAllDemoData } = useLammah();
  const [daysBefore, setDaysBefore] = useState<number>(db.settings.renewalPromptDaysBefore);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(daysBefore);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
          الإعدادات الأساسية للجمعية
        </h2>
        <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-1">
          ضبط نافذة تقييم التجديد وإدارة بيانات العرض التجريبي.
        </p>
      </div>

      {/* Renewal Window Setting */}
      <form onSubmit={handleSave} className="lammah-card rounded-[var(--cxa-radius-md)] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]" />
          <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
            إعدادات تجربة التقييم قبل التجديد
          </h3>
        </div>

        <div>
          <label
            htmlFor="renewal-days-input"
            className="block text-sm font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1.5"
          >
            إظهار تنبيه التقييم التفاعلي قبل تاريخ انتهاء العضوية بـ (أيام)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="renewal-days-input"
              type="number"
              min={7}
              max={90}
              value={daysBefore}
              onChange={(e) => setDaysBefore(Number(e.target.value))}
              className="w-28 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3.5 py-2 text-sm font-mono tabular-nums text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] focus:outline-none focus:ring-2 focus:ring-[var(--cxa-indigo)] dark:focus:ring-[var(--cxa-indigo)]"
            />
            <span className="text-sm text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
              يومًا قبل موعد التجديد (من 7 إلى 90 يومًا)
            </span>
          </div>
        </div>

        <div className="pt-2">
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الإعدادات</span>
          </motion.button>
        </div>
      </form>

      {/* Architecture & Future Supabase Readiness Card */}
      <section className="lammah-card rounded-[var(--cxa-radius-md)] p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-[var(--cxa-indigo)]" />
          <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
            حالة التخزين والاستعداد للربط المستقبلي مع Supabase
          </h3>
        </div>
        <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] leading-relaxed">
          {db.settings.demoModeNotice}
        </p>
        <ul className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] space-y-1.5 list-disc pr-4 leading-relaxed">
          <li>
            التخزين المحلي (LocalStorage) مؤقت داخل هذا المتصفح فقط، وليس قاعدة بيانات مشتركة أو
            آمنة للإنتاج.
          </li>
          <li>
            تبديل الحسابات في الشريط الجانبي هو أداة عرض للهاكاثون فقط؛ عند الربط بـ Supabase سيتم
            فصل صلاحيات العضو والإدارة فعليًا عبر Supabase Auth وRow Level Security (RLS).
          </li>
          <li>
            جميع استدعاءات Gemini API تتم عبر خادم Express الآمن ولا يُكشف أي مفتاح في المتصفح.
          </li>
        </ul>
      </section>

      {/* Reset Demo Data */}
      <section className="lammah-card rounded-[var(--cxa-radius-md)] p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
            إعادة تعيين بيانات العرض التجريبي
          </h3>
          <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mt-1">
            يُعيد جميع الأعضاء التجريبيين والفرص والتسجيلات والملاحظات والمقترحات إلى حالتها
            الأولية الجاهزة للعرض أمام لجنة التحكيم.
          </p>
        </div>

        {!confirmReset ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-amber-text)]/30 bg-[var(--cxa-surface)] dark:bg-[var(--cxa-indigo)]/15 text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] text-sm font-semibold hover:bg-[var(--cxa-indigo)]/15 dark:hover:bg-[var(--cxa-indigo)]/25 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة تعيين بيانات DEMO</span>
          </motion.button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-surface)] dark:bg-[var(--cxa-indigo)]/15 border border-[var(--cxa-amber-text)]/30">
            <p className="text-xs font-semibold text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)]">
              هل أنت متأكد من مسح التعديلات المحلية وإعادة البيانات التجريبية؟
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAllDemoData();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-surface)] text-[var(--cxa-white)] text-xs font-semibold transition-colors"
              >
                نعم، أعد التعيين
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] text-xs font-medium"
              >
                تراجع
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

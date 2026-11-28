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
        <h2 className="text-xl sm:text-2xl font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
          الإعدادات الأساسية للجمعية
        </h2>
        <p className="text-sm text-[#524B44] dark:text-[#D8CFC6] mt-1">
          ضبط نافذة تقييم التجديد وإدارة بيانات العرض التجريبي.
        </p>
      </div>

      {/* Renewal Window Setting */}
      <form onSubmit={handleSave} className="lammah-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#2038E2] dark:text-[#007BFF]" />
          <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
            إعدادات تجربة التقييم قبل التجديد
          </h3>
        </div>

        <div>
          <label
            htmlFor="renewal-days-input"
            className="block text-sm font-semibold text-[#1A1A1A] dark:text-[#D8CFC6] mb-1.5"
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
              className="w-28 rounded-xl border border-[#1A1A1A]/15 dark:border-[#FFE6D0]/18 bg-white dark:bg-[#2B2B2B] px-3.5 py-2 text-sm font-mono tabular-nums text-[#1A1A1A] dark:text-[#FFFAF5] focus:outline-none focus:ring-2 focus:ring-[#2038E2] dark:focus:ring-[#007BFF]"
            />
            <span className="text-sm text-[#787067] dark:text-[#9E958C]">
              يومًا قبل موعد التجديد (من 7 إلى 90 يومًا)
            </span>
          </div>
        </div>

        <div className="pt-2">
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2038E2] hover:bg-[#192EC2] text-[#FFFAF5] text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الإعدادات</span>
          </motion.button>
        </div>
      </form>

      {/* Architecture & Future Supabase Readiness Card */}
      <section className="lammah-card rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-[#007BFF]" />
          <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
            حالة التخزين والاستعداد للربط المستقبلي مع Supabase
          </h3>
        </div>
        <p className="text-sm text-[#524B44] dark:text-[#D8CFC6] leading-relaxed">
          {db.settings.demoModeNotice}
        </p>
        <ul className="text-xs text-[#524B44] dark:text-[#D8CFC6] space-y-1.5 list-disc pr-4 leading-relaxed">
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
      <section className="lammah-card rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
            إعادة تعيين بيانات العرض التجريبي
          </h3>
          <p className="text-xs text-[#787067] dark:text-[#9E958C] mt-1">
            يُعيد جميع الأعضاء التجريبيين والفرص والتسجيلات والملاحظات والمقترحات إلى حالتها
            الأولية الجاهزة للعرض أمام لجنة التحكيم.
          </p>
        </div>

        {!confirmReset ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#FF5A00]/30 bg-[#FFF1EA] dark:bg-[#FF5A00]/15 text-[#C24100] dark:text-[#FF8A4C] text-sm font-semibold hover:bg-[#FF5A00]/15 dark:hover:bg-[#FF5A00]/25 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة تعيين بيانات DEMO</span>
          </motion.button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[#FFF1EA] dark:bg-[#FF5A00]/15 border border-[#FF5A00]/30">
            <p className="text-xs font-semibold text-[#C24100] dark:text-[#FF8A4C]">
              هل أنت متأكد من مسح التعديلات المحلية وإعادة البيانات التجريبية؟
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAllDemoData();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#FF5A00] hover:bg-[#E04E00] text-[#FFFAF5] text-xs font-semibold transition-colors"
              >
                نعم، أعد التعيين
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#2B2B2B] border border-[#1A1A1A]/15 dark:border-[#FFE6D0]/18 text-[#1A1A1A] dark:text-[#FFFAF5] text-xs font-medium"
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

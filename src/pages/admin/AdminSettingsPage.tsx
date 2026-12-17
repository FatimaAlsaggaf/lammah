import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Save, Settings } from 'lucide-react';
import { useLammah } from '../../context/LammahContext';

export function AdminSettingsPage() {
  const { db, saveSettings } = useLammah();
  const [daysBefore, setDaysBefore] = useState<number>(db.settings.renewalPromptDaysBefore);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(daysBefore);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
          إعدادات العضوية
        </h2>
      </div>

      {/* Renewal Window Setting */}
      <form onSubmit={handleSave} className="lammah-card rounded-[var(--cxa-radius-md)] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]" />
          <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
            تذكير التجديد
          </h3>
        </div>

        <div>
          <label
            htmlFor="renewal-days-input"
            className="block text-sm font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1.5"
          >
            إظهار التقييم قبل انتهاء العضوية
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
              يومًا (7–90)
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

    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Building2, Check, MapPin, Route, Sparkles, UserRound, X } from 'lucide-react';
import { GOAL_CATEGORY_OPTIONS, TOPIC_SUGGESTIONS } from '../data/seed';
import { useLammah } from '../context/LammahContext';
import type { GoalCategory } from '../types/domain';
import { AnimatedProgressBar, LAMMAH_EASE } from './motion/LammahMotion';
import { BrandLogo } from './BrandLogo';

export function OnboardingModal() {
  const { db, activeMember, onboardingOpen, setOnboardingOpen, saveGoals } = useLammah();

  const existingGoals = db.memberGoals.filter((g) => g.memberId === activeMember.id);
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [selectedCategories, setSelectedCategories] = useState<GoalCategory[]>(() =>
    existingGoals.length > 0
      ? Array.from(new Set(existingGoals.map((g) => g.category)))
      : ['professional_skills']
  );
  const [selectedTopics, setSelectedTopics] = useState<string[]>(() =>
    activeMember.interests.length > 0
      ? activeMember.interests
      : ['الذكاء الاصطناعي في تجربة العميل', 'تصميم رحلة العميل']
  );
  const [customGoalText, setCustomGoalText] = useState<string>(
    existingGoals.find((goal) => goal.category === 'custom')?.title ?? existingGoals[0]?.customDescription ?? ''
  );
  const [validationError, setValidationError] = useState('');

  // Opening from the member dashboard restarts the journey without deleting existing goals.
  useEffect(() => {
    if (!onboardingOpen) return;
    setStep(0);
    setValidationError('');
    setSelectedCategories(
      existingGoals.length > 0
        ? Array.from(new Set(existingGoals.map((goal) => goal.category)))
        : ['professional_skills']
    );
    setSelectedTopics(activeMember.interests.length ? [...activeMember.interests] : [
      'الذكاء الاصطناعي في تجربة العميل', 'تصميم رحلة العميل',
    ]);
    setCustomGoalText(existingGoals.find((goal) => goal.category === 'custom')?.title ?? existingGoals[0]?.customDescription ?? '');
    // Re-initialize only on opening or switching the demo member.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onboardingOpen, activeMember.id]);

  const toggleCategory = (cat: GoalCategory) => {
    setValidationError('');
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleNext = () => {
    if (selectedCategories.length === 0) {
      setValidationError('اختر هدفًا واحدًا على الأقل لنخصص لك رحلتك.');
      return;
    }
    if (selectedCategories.includes('custom') && !customGoalText.trim()) {
      setValidationError('اكتب هدفك الآخر في الحقل الظاهر أسفل الخيارات للمتابعة.');
      return;
    }
    setValidationError('');
    setStep(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCategories.length === 0 && !customGoalText.trim()) {
      setValidationError('اختر هدفًا واحدًا على الأقل أو اكتب هدفك الخاص لنخصص لك التجربة.');
      return;
    }
    if (selectedCategories.includes('custom') && !customGoalText.trim()) {
      setValidationError('يرجى كتابة الهدف الآخر قبل حفظ أهدافك.');
      setStep(1);
      return;
    }
    saveGoals(selectedCategories, customGoalText, selectedTopics);
    setStep(0);
  };

  return (
    <AnimatePresence>
      {onboardingOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="onboarding-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--cxa-ink)]/70 backdrop-blur-xs overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.26, ease: LAMMAH_EASE }}
            className="bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/15 rounded-[var(--cxa-radius-lg)] w-full max-w-2xl my-8 overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="lammah-hero-surface text-[var(--cxa-white)] px-6 py-5 flex items-start justify-between gap-4">
              <div className="space-y-3">
                <BrandLogo onDark size="sm" />
                <div>
                  <p className="text-xs text-[var(--cxa-gold)] font-medium">
                    أهلًا بك يا {activeMember.fullName.split(' ')[0]} · الخطوة {step + 1} من 3
                  </p>
                  <h2 id="onboarding-title" className="text-xl font-bold text-balance mt-0.5 text-[var(--cxa-white)]">
                    {step === 0 ? 'من هنا تبدأ رحلتك مع لمّاح' : step === 1 ? 'وش هدفك من عضويتك؟' : 'خلّنا نعرف اهتماماتك أكثر'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--cxa-lavender)] mt-1">
                    نبدأ بملف العضو، ثم نخصّص الأهداف والاهتمامات لنرشّح الفرص المناسبة لك.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOnboardingOpen(false)}
                aria-label="إغلاق نافذة تحديد الأهداف"
                className="p-2 rounded-[var(--cxa-radius-sm)] text-[var(--cxa-lavender)] hover:bg-white/10 hover:text-[var(--cxa-white)] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pt-4">
              <AnimatedProgressBar
                percent={step === 0 ? 33 : step === 1 ? 66 : 100}
                heightClass="h-1.5"
                trackClass="bg-[var(--cxa-mist)] dark:bg-[var(--cxa-ink)]"
                fillClass="bg-[var(--cxa-indigo)] dark:bg-[var(--cxa-indigo)]"
              />
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <AnimatePresence mode="wait">
                {step === 0 ? (
                  <motion.div
                    key="journey-intro"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.22, ease: LAMMAH_EASE }}
                    className="space-y-4"
                  >
                    <div className="rounded-[var(--cxa-radius-md)] border border-[var(--cxa-indigo)]/15 dark:border-[var(--cxa-indigo)]/20 bg-gradient-to-bl from-[var(--cxa-surface)] via-white to-[var(--cxa-surface)] dark:from-[var(--cxa-ink)] dark:via-[var(--cxa-ink)] dark:to-[var(--cxa-ink)] p-5 sm:p-6">
                      <div className="flex items-center gap-2.5 text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                        <Building2 className="h-5 w-5" />
                        <span className="text-sm font-bold">{db.settings.associationDisplayName}</span>
                      </div>
                      <p className="mt-3 text-lg font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                        عضويتك، تجربة مصممة حول أهدافك
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
                        لمّاح يتعرّف على ما يهمك ليبحث عن فرص مناسبة، ويكشف الاحتياجات المشتركة
                        التي يمكن أن تتحول إلى مبادرات تراجعها إدارة الجمعية.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-[var(--cxa-radius-md)] border border-[var(--cxa-ink-text)]/10 dark:border-white/10 bg-white dark:bg-[var(--cxa-ink)] p-4">
                        <div className="flex items-center gap-2 text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)]">
                          <UserRound className="h-4 w-4" /> حسابك التجريبي
                        </div>
                        <p className="mt-2 font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">{activeMember.fullName}</p>
                        <p className="text-xs mt-1 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">{activeMember.jobTitle}</p>
                      </div>
                      <div className="rounded-[var(--cxa-radius-md)] border border-[var(--cxa-ink-text)]/10 dark:border-white/10 bg-white dark:bg-[var(--cxa-ink)] p-4">
                        <div className="flex items-center gap-2 text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)]">
                          <MapPin className="h-4 w-4" /> بيانات العضوية
                        </div>
                        <p className="mt-2 font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">{activeMember.city}</p>
                        <p className="text-xs mt-1 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">{activeMember.membershipTier}</p>
                      </div>
                    </div>
                    <p className="flex items-start gap-2 text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)]">
                      <Route className="mt-0.5 h-4 w-4 shrink-0" />
                      هذه بيانات عرض تجريبي موجودة مسبقًا، ولا تحتاج لإدخال معلومات الجمعية أو إنشاء حساب.
                    </p>
                  </motion.div>
                ) : step === 1 ? (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.22, ease: LAMMAH_EASE }}
                    className="space-y-4"
                  >
                    <label className="block text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                      1. اختر أهدافك الأساسية (يمكنك اختيار أكثر من هدف)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {GOAL_CATEGORY_OPTIONS.map((option) => {
                        const selected = selectedCategories.includes(option.key);
                        return (
                          <motion.button
                            key={option.key}
                            whileTap={{ scale: 0.985 }}
                            type="button"
                            onClick={() => toggleCategory(option.key)}
                            aria-pressed={selected}
                            className={`flex items-start gap-3 p-3.5 rounded-[var(--cxa-radius-md)] border text-right transition-colors ${
                              selected
                                ? 'border-[var(--cxa-indigo)] bg-[var(--cxa-mist)]/65 dark:bg-[var(--cxa-indigo)]/20 dark:border-[var(--cxa-indigo)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]'
                                : 'border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] hover:border-[var(--cxa-indigo)]/40 dark:hover:border-[var(--cxa-indigo)]/45'
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                                selected
                                  ? 'bg-[var(--cxa-indigo)] border-[var(--cxa-indigo)] text-[var(--cxa-white)] dark:bg-[var(--cxa-indigo)] dark:border-[var(--cxa-indigo)]'
                                  : 'border-[var(--cxa-ink-text)]/25 dark:border-[var(--cxa-gold)]/30 bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)]'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm font-semibold">{option.label}</span>
                              <span className="block text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-0.5 leading-relaxed">
                                {option.description}
                              </span>
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                    {selectedCategories.includes('custom') && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-[var(--cxa-radius-md)] border border-[var(--cxa-indigo)]/30 bg-[var(--cxa-surface)] p-4 dark:border-[var(--cxa-indigo)]/40 dark:bg-[var(--cxa-indigo)]/10"
                      >
                        <label htmlFor="other-goal-input" className="mb-2 block text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                          وش هدفك الآخر؟ <span className="text-[var(--cxa-error-text)]">*</span>
                        </label>
                        <textarea
                          id="other-goal-input"
                          autoFocus
                          required
                          rows={3}
                          maxLength={500}
                          value={customGoalText}
                          onChange={(event) => { setCustomGoalText(event.target.value); setValidationError(''); }}
                          placeholder="مثال: أبغى أتعرف على ممارسين في تجربة العميل وأطوّر مهاراتي في تحليل صوت العميل"
                          aria-describedby="other-goal-help"
                          className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-indigo)] bg-white px-4 py-3 text-sm text-[var(--cxa-ink-text)] outline-none placeholder:text-[var(--cxa-indigo)] focus-visible:ring-2 focus-visible:ring-[var(--cxa-indigo)] dark:border-white/20 dark:bg-[var(--cxa-ink)] dark:text-white dark:placeholder:text-[var(--cxa-lavender)]"
                        />
                        <p id="other-goal-help" className="mt-1.5 text-xs leading-relaxed text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                          اكتب هدفك بطريقتك، ولمّاح يستخدمه لاحقًا لتخصيص الترشيحات.
                        </p>
                      </motion.div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.22, ease: LAMMAH_EASE }}
                    className="space-y-5"
                  >
                    <div>
                      <label className="block text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mb-2.5">
                        2. المجالات التي تهمك في تجربة العميل
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {TOPIC_SUGGESTIONS.map((topic) => {
                          const active = selectedTopics.includes(topic);
                          return (
                            <motion.button
                              key={topic}
                              whileTap={{ scale: 0.96 }}
                              type="button"
                              onClick={() => toggleTopic(topic)}
                              aria-pressed={active}
                              className={`px-3.5 py-2 text-xs font-semibold rounded-[var(--cxa-radius-sm)] border transition-colors ${
                                active
                                  ? 'bg-[var(--cxa-indigo)] border-[var(--cxa-indigo)] dark:bg-[var(--cxa-indigo)] dark:border-[var(--cxa-amber-text)] text-[var(--cxa-white)] shadow-sm'
                                  : 'bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/14 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] hover:bg-[var(--cxa-mist)]/55 dark:hover:bg-[var(--cxa-ink)]'
                              }`}
                            >
                              {topic}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    {!selectedCategories.includes('custom') && (
                    <div>
                      <label
                        htmlFor="custom-goal-input"
                        className="block text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mb-1.5"
                      >
                        3. أضف وصفًا حرًا لهدفك (اختياري)
                      </label>
                      <textarea
                        id="custom-goal-input"
                        rows={3}
                        value={customGoalText}
                        onChange={(e) => {
                          setValidationError('');
                          setCustomGoalText(e.target.value);
                        }}
                        placeholder="مثال: أرغب في تعلم تطبيقات الذكاء الاصطناعي في تجربة العميل وبناء مشروع عملي مع ممارسين..."
                        className="w-full rounded-[var(--cxa-radius-md)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] px-4 py-3 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] placeholder:text-[var(--cxa-slate)] dark:placeholder:text-[var(--cxa-slate)] focus:outline-none focus:ring-2 focus:ring-[var(--cxa-indigo)] dark:focus:ring-[var(--cxa-indigo)]"
                      />
                    </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {validationError && (
                <p
                  role="alert"
                  className="text-sm text-[var(--cxa-amber-text)] bg-[var(--cxa-mist)]/60 dark:bg-[var(--cxa-indigo)]/15 border border-[var(--cxa-amber-text)]/35 rounded-[var(--cxa-radius-sm)] px-4 py-2.5"
                >
                  {validationError}
                </p>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12">
                {step !== 0 && (
                  <button
                    type="button"
                    onClick={() => setStep(step === 2 ? 1 : 0)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]"
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span>السابق</span>
                  </button>
                )}

                {step === 0 ? (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] hover:bg-[var(--cxa-indigo)] transition-colors"
                  >
                    <span>ابدأ تخصيص رحلتي</span>
                    <ArrowLeft className="w-4 h-4" />
                  </motion.button>
                ) : step === 1 ? (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] hover:bg-[var(--cxa-indigo)] transition-colors"
                  >
                    <span>متابعة وتحديد المجالات</span>
                    <ArrowLeft className="w-4 h-4" />
                  </motion.button>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] hover:bg-[var(--cxa-indigo)] transition-all shadow-sm"
                  >
                    <Sparkles className="w-4 h-4 text-[var(--cxa-gold)]" />
                    <span>حفظ الأهداف وتفعيل توصيات لمّاح</span>
                  </motion.button>
                )}
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/70 backdrop-blur-xs overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.26, ease: LAMMAH_EASE }}
            className="bg-[#FFFAF5] dark:bg-[#232323] border border-[#1A1A1A]/12 dark:border-[#FFE6D0]/15 rounded-3xl w-full max-w-2xl my-8 overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="lammah-hero-surface text-[#FFFAF5] px-6 py-5 flex items-start justify-between gap-4">
              <div className="space-y-3">
                <BrandLogo onDark size="sm" />
                <div>
                  <p className="text-xs text-[#FFE6D0] font-medium">
                    أهلًا بك يا {activeMember.fullName.split(' ')[0]} · الخطوة {step + 1} من 3
                  </p>
                  <h2 id="onboarding-title" className="text-xl font-bold text-balance mt-0.5 text-[#FFFAF5]">
                    {step === 0 ? 'من هنا تبدأ رحلتك مع لمّاح' : step === 1 ? 'وش هدفك من عضويتك؟' : 'خلّنا نعرف اهتماماتك أكثر'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#D8CFC6] mt-1">
                    نبدأ بملف العضو، ثم نخصّص الأهداف والاهتمامات لنرشّح الفرص المناسبة لك.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOnboardingOpen(false)}
                aria-label="إغلاق نافذة تحديد الأهداف"
                className="p-2 rounded-xl text-[#D8CFC6] hover:bg-white/10 hover:text-[#FFFAF5] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pt-4">
              <AnimatedProgressBar
                percent={step === 0 ? 33 : step === 1 ? 66 : 100}
                heightClass="h-1.5"
                trackClass="bg-[#FFE6D0] dark:bg-[#32302E]"
                fillClass="bg-[#2038E2] dark:bg-[#007BFF]"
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
                    <div className="rounded-2xl border border-[#2038E2]/15 dark:border-[#6A8EFF]/20 bg-gradient-to-bl from-[#E8EDFF] via-white to-[#FFF3E8] dark:from-[#252D4B] dark:via-[#222222] dark:to-[#342922] p-5 sm:p-6">
                      <div className="flex items-center gap-2.5 text-[#2038E2] dark:text-[#ABC3FF]">
                        <Building2 className="h-5 w-5" />
                        <span className="text-sm font-bold">{db.settings.associationDisplayName}</span>
                      </div>
                      <p className="mt-3 text-lg font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                        عضويتك، تجربة مصممة حول أهدافك
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#524B44] dark:text-[#D8CFC6]">
                        لمّاح يتعرّف على ما يهمك ليبحث عن فرص مناسبة، ويكشف الاحتياجات المشتركة
                        التي يمكن أن تتحول إلى مبادرات تراجعها إدارة الجمعية.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-[#1A1A1A]/10 dark:border-white/10 bg-white dark:bg-[#292929] p-4">
                        <div className="flex items-center gap-2 text-xs text-[#787067] dark:text-[#B7ACA0]">
                          <UserRound className="h-4 w-4" /> حسابك التجريبي
                        </div>
                        <p className="mt-2 font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">{activeMember.fullName}</p>
                        <p className="text-xs mt-1 text-[#524B44] dark:text-[#D8CFC6]">{activeMember.jobTitle}</p>
                      </div>
                      <div className="rounded-2xl border border-[#1A1A1A]/10 dark:border-white/10 bg-white dark:bg-[#292929] p-4">
                        <div className="flex items-center gap-2 text-xs text-[#787067] dark:text-[#B7ACA0]">
                          <MapPin className="h-4 w-4" /> بيانات العضوية
                        </div>
                        <p className="mt-2 font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">{activeMember.city}</p>
                        <p className="text-xs mt-1 text-[#524B44] dark:text-[#D8CFC6]">{activeMember.membershipTier}</p>
                      </div>
                    </div>
                    <p className="flex items-start gap-2 text-xs text-[#787067] dark:text-[#B7ACA0]">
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
                    <label className="block text-sm font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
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
                            className={`flex items-start gap-3 p-3.5 rounded-2xl border text-right transition-colors ${
                              selected
                                ? 'border-[#2038E2] bg-[#FFE6D0]/65 dark:bg-[#2038E2]/20 dark:border-[#007BFF] text-[#1A1A1A] dark:text-[#FFFAF5]'
                                : 'border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 bg-[#FFFFFF] dark:bg-[#2B2B2B] text-[#1A1A1A] dark:text-[#FFFAF5] hover:border-[#2038E2]/40 dark:hover:border-[#007BFF]/45'
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                                selected
                                  ? 'bg-[#2038E2] border-[#2038E2] text-[#FFFAF5] dark:bg-[#007BFF] dark:border-[#007BFF]'
                                  : 'border-[#1A1A1A]/25 dark:border-[#FFE6D0]/30 bg-[#FFFAF5] dark:bg-[#1A1A1A]'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm font-semibold">{option.label}</span>
                              <span className="block text-xs text-[#524B44] dark:text-[#D8CFC6] mt-0.5 leading-relaxed">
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
                        className="rounded-2xl border border-[#2038E2]/30 bg-[#F3F6FF] p-4 dark:border-[#7291FF]/40 dark:bg-[#2038E2]/10"
                      >
                        <label htmlFor="other-goal-input" className="mb-2 block text-sm font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                          وش هدفك الآخر؟ <span className="text-[#C14938]">*</span>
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
                          className="w-full rounded-xl border border-[#CDD7F4] bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none placeholder:text-[#78849A] focus-visible:ring-2 focus-visible:ring-[#2038E2] dark:border-white/20 dark:bg-[#262C3F] dark:text-white dark:placeholder:text-[#AAB6CD]"
                        />
                        <p id="other-goal-help" className="mt-1.5 text-xs leading-relaxed text-[#61718C] dark:text-[#BCC7DA]">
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
                      <label className="block text-sm font-bold text-[#1A1A1A] dark:text-[#FFFAF5] mb-2.5">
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
                              className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                                active
                                  ? 'bg-[#2038E2] border-[#2038E2] dark:bg-[#FF5A00] dark:border-[#FF5A00] text-[#FFFAF5] shadow-sm'
                                  : 'bg-[#FFFFFF] dark:bg-[#2B2B2B] border-[#1A1A1A]/12 dark:border-[#FFE6D0]/14 text-[#1A1A1A] dark:text-[#FFFAF5] hover:bg-[#FFE6D0]/55 dark:hover:bg-[#323232]'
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
                        className="block text-sm font-bold text-[#1A1A1A] dark:text-[#FFFAF5] mb-1.5"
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
                        className="w-full rounded-2xl border border-[#1A1A1A]/15 dark:border-[#FFE6D0]/18 bg-[#FFFFFF] dark:bg-[#1A1A1A] px-4 py-3 text-sm text-[#1A1A1A] dark:text-[#FFFAF5] placeholder:text-[#787067] dark:placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#2038E2] dark:focus:ring-[#007BFF]"
                      />
                    </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {validationError && (
                <p
                  role="alert"
                  className="text-sm text-[#FF5A00] bg-[#FFE6D0]/60 dark:bg-[#FF5A00]/15 border border-[#FF5A00]/35 rounded-xl px-4 py-2.5"
                >
                  {validationError}
                </p>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12">
                {step !== 0 && (
                  <button
                    type="button"
                    onClick={() => setStep(step === 2 ? 1 : 0)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#524B44] dark:text-[#D8CFC6] hover:text-[#1A1A1A] dark:hover:text-[#FFFAF5]"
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
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#2038E2] text-[#FFFAF5] hover:bg-[#192EC2] transition-colors"
                  >
                    <span>ابدأ تخصيص رحلتي</span>
                    <ArrowLeft className="w-4 h-4" />
                  </motion.button>
                ) : step === 1 ? (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#2038E2] text-[#FFFAF5] hover:bg-[#192EC2] transition-colors"
                  >
                    <span>متابعة وتحديد المجالات</span>
                    <ArrowLeft className="w-4 h-4" />
                  </motion.button>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#2038E2] text-[#FFFAF5] hover:bg-[#192EC2] transition-all shadow-sm"
                  >
                    <Sparkles className="w-4 h-4 text-[#FFE6D0]" />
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

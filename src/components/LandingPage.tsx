import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft, CalendarCheck2, CheckCircle2, Compass,
  Lightbulb, ShieldCheck, Target,
} from 'lucide-react';
import type { ThemeMode } from '../context/LammahContext';
import { BrandLogo } from './BrandLogo';
import { MemberAvatar } from './MemberAvatar';
import { AssociationLogo } from './AssociationLogo';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  memberId: string;
  memberName: string;
  onEnterMember: () => void;
  onEnterAdmin: () => void;
}

const stages = [
  { title: 'يفهم أهدافك', Icon: Target },
  { title: 'يرشّح المناسب', Icon: Compass },
  { title: 'يسهّل المشاركة', Icon: CalendarCheck2 },
];

export function LandingPage({
  memberId, memberName, onEnterMember, onEnterAdmin,
}: LandingPageProps) {
  const reducedMotion = useReducedMotion();
  // On the very first visit, let the existing splash leave before the ink starts.
  const inkDelay = React.useMemo(() => {
    if (typeof window === 'undefined') return 0.4;
    try { return window.sessionStorage.getItem('lammah_intro_seen_v1') !== '1' ? 2.25 : 0.4; }
    catch { return 0.4; }
  }, []);

  return (
    <div dir="rtl" className="lammah-landing-gradient relative isolate min-h-[100dvh] overflow-x-clip text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
      <header className="sticky top-0 z-30 border-b border-white/50 bg-white/30 backdrop-blur-2xl dark:border-white/10 dark:bg-[var(--cxa-ink)]/30">
        <div className="relative mx-auto flex h-[78px] w-full max-w-[1232px] items-center justify-between gap-3 px-4 sm:px-8">
          <div className="flex items-center gap-6 sm:gap-8 min-w-0">
            <AssociationLogo />
            <span aria-hidden="true" className="hidden sm:block h-8 w-px shrink-0 bg-[var(--cxa-line)]" />
            <BrandLogo compact size="sm" />
          </div>
          <span className="hidden sm:block text-sm font-medium text-[var(--cxa-slate)]">العضوية، رحلة قيمة</span>
        </div>
      </header>

      <main className="relative mx-auto grid w-full max-w-[1232px] grid-cols-1 items-center gap-10 px-5 pb-16 pt-11 sm:px-8 sm:pt-16 lg:min-h-[min(800px,calc(100dvh-78px))] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <section className="min-w-0" aria-labelledby="landing-title">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <p className="text-sm font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">لمّاح · عضوية تصنع أثرًا</p>
            <h1 id="landing-title" className="mt-7 max-w-[690px] text-[clamp(2.5rem,5.1vw,4.65rem)] font-bold leading-[1.55] tracking-[-0.025em] text-balance">
              <span className="block">
                العضوية،{' '}
                <span className="relative inline-block whitespace-nowrap px-2 text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
                  ليست
                  <svg aria-hidden="true" viewBox="0 0 190 105" preserveAspectRatio="none" fill="none" className="pointer-events-none absolute -inset-x-2 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+16px)] overflow-visible">
                    <motion.path d="M19 62 C3 32 52 8 111 13 C166 19 187 40 170 70 C148 102 82 101 36 85 C11 76 13 49 30 29" stroke="var(--cxa-indigo)" strokeWidth="2.5" strokeLinecap="round" initial={reducedMotion ? false : { pathLength: 0, opacity: 0.25 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 1, delay: inkDelay, ease: 'easeInOut' }} />
                    <motion.path d="M28 29 C65 2 154 11 178 44 C185 72 128 99 67 92" stroke="var(--cxa-indigo)" strokeWidth="1.4" strokeLinecap="round" initial={reducedMotion ? false : { pathLength: 0, opacity: 0.2 }} animate={{ pathLength: 1, opacity: 0.85 }} transition={{ duration: 0.85, delay: inkDelay + 0.3, ease: 'easeInOut' }} />
                  </svg>
                </span>{' '}
                بطاقة.
              </span>
              <span className="mt-1 block">
                بل{' '}
                <span className="relative inline-block whitespace-nowrap">
                  رحلة قيمة.
                  <svg aria-hidden="true" viewBox="0 0 240 22" preserveAspectRatio="none" fill="none" className="pointer-events-none absolute -bottom-2 right-0 h-4 w-full overflow-visible">
                    <motion.path d="M8 12 C72 7 156 12 234 4" stroke="var(--cxa-indigo)" strokeWidth="2.5" strokeLinecap="round" initial={reducedMotion ? false : { pathLength: 0, opacity: 0.3 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.8, delay: inkDelay + 0.95, ease: 'easeInOut' }} />
                    <motion.path d="M21 20 C105 15 177 18 233 13" stroke="var(--cxa-indigo)" strokeWidth="1.5" strokeLinecap="round" initial={reducedMotion ? false : { pathLength: 0, opacity: 0.2 }} animate={{ pathLength: 1, opacity: 0.9 }} transition={{ duration: 0.75, delay: inkDelay + 1.2, ease: 'easeInOut' }} />
                  </svg>
                </span>
              </span>
            </h1>
            <p className="mt-6 max-w-[540px] text-[16px] leading-[1.95] text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] sm:text-lg">
              يربط لمّاح طموحات الأعضاء بالفرص الأنسب لهم، ويساعد الجمعية على فهم احتياجاتهم وتحويلها إلى قيمة حقيقية.
            </p>
          </motion.div>

          <div className="mt-9 grid grid-cols-3 gap-2 sm:gap-3" aria-label="كيف تبدأ تجربة لمّاح">
            {stages.map(({ title, Icon }) => (
              <div key={title} className="rounded-[var(--cxa-radius-md)] border border-white/60 bg-white/50 p-3 shadow-[0_12px_32px_-25px_rgba(26,36,80,.3)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.055] sm:p-4">
                <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-surface)] text-[var(--cxa-indigo)] dark:bg-white/10 dark:text-[var(--cxa-lavender)]">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <p className="text-[12px] font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-slate)] sm:text-sm">{title}</p>
                
              </div>
            ))}
          </div>
        </section>

        <motion.section
          id="entry"
          aria-labelledby="entry-title"
          initial={reducedMotion ? false : { opacity: 0, y: 23, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.66, delay: 0.12 }}
          className="relative min-w-0"
        >
          <div aria-hidden="true" className="absolute -inset-3 rounded-[var(--cxa-radius-lg)] bg-gradient-to-br from-[var(--cxa-indigo)]/15 via-transparent to-[var(--cxa-indigo)]/10 blur-xl" />
          <div className="relative overflow-hidden rounded-[var(--cxa-radius-lg)] border border-white/75 bg-white/75 p-5 shadow-[0_35px_95px_-36px_rgba(17,28,75,.25)] backdrop-blur-[32px] dark:border-white/15 dark:bg-[var(--cxa-ink)]/85 dark:shadow-[0_40px_90px_-42px_rgba(0,0,0,.8)] sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="mb-2 block text-[12px] font-bold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">بوابة أعضاء الجمعية</span>
                <h2 id="entry-title" className="text-2xl font-bold tracking-tight sm:text-[29px]">ابدأ تجربتك</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)] sm:text-sm">اختر بوابة العضو أو الإدارة لاستكشاف لمّاح.</p>
              </div>
              <BrandLogo compact size="sm" />
            </div>

            <div className="mt-7 rounded-[var(--cxa-radius-lg)] border border-[var(--cxa-line)] bg-[var(--cxa-paper)] p-4 dark:border-white/10 dark:bg-[var(--cxa-ink)] sm:p-5">
              <div className="flex items-center gap-3">
                <MemberAvatar memberId={memberId} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">حساب عضو تجريبي جاهز</p>
                  <p className="mt-1 truncate text-[17px] font-bold text-[var(--cxa-indigo)] dark:text-white">{memberName}</p>

                </div>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--cxa-success-text)] dark:text-[var(--cxa-success-text)]" />
              </div>
            </div>

            <button
              type="button"
              onClick={onEnterMember}
              className="mt-5 flex min-h-14 w-full items-center justify-center gap-3 rounded-[var(--cxa-radius-md)] bg-[var(--cxa-amber)] px-5 text-[15px] font-bold text-white shadow-[0_12px_30px_-14px_rgba(61,61,150,.8)] transition-[background,transform] hover:-translate-y-0.5 hover:bg-[var(--cxa-indigo-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cxa-indigo)]"
            >
              <span>الدخول كتجربة عضو</span>
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="my-5 flex items-center gap-3 text-[12px] text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]">
              <span className="h-px flex-1 bg-[var(--cxa-surface)] dark:bg-white/10" />
              <span>أو</span>
              <span className="h-px flex-1 bg-[var(--cxa-surface)] dark:bg-white/10" />
            </div>

            <button
              type="button"
              onClick={onEnterAdmin}
              className="flex min-h-13 w-full items-center justify-center gap-2.5 rounded-[var(--cxa-radius-md)] border border-[var(--cxa-indigo)] bg-white px-4 py-3 text-[14px] font-bold text-[var(--cxa-indigo)] transition-colors hover:bg-[var(--cxa-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cxa-indigo)] dark:border-white/20 dark:bg-white/5 dark:text-[var(--cxa-lavender)] dark:hover:bg-white/10"
            >
              <ShieldCheck className="h-[19px] w-[19px]" />
              <span>استكشاف لوحة إدارة الجمعية</span>
            </button>

            <p className="mt-6 flex items-start gap-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-paper)] p-3 text-[12px] leading-[1.8] text-[var(--cxa-indigo)] dark:bg-white/5 dark:text-[var(--cxa-lavender)]">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cxa-lavender)]" />
              دخول تجريبي دون كلمة مرور؛ ربط حسابات الجمعية الرسمية مستهدف لاحقًا.
            </p>
          </div>
        </motion.section>
      </main>

      <footer className="relative border-t border-[var(--cxa-ink-text)]/[0.07] px-5 py-5 text-center text-[12px] leading-relaxed text-[var(--cxa-indigo)] dark:border-white/10 dark:text-[var(--cxa-lavender)]">
        لمّاح · تجربة أولية ببيانات تجريبية
      </footer>
    </div>
  );
}

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft, ArrowUpLeft, CalendarCheck2, CheckCircle2, Compass,
  Fingerprint, Lightbulb, ShieldCheck, Sparkles, Target,
} from 'lucide-react';
import type { ThemeMode } from '../context/LammahContext';
import { BrandLogo } from './BrandLogo';
import { MemberAvatar } from './MemberAvatar';
import { SunMoonThemeToggle } from './SunMoonThemeToggle';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  memberId: string;
  memberName: string;
  onEnterMember: () => void;
  onEnterAdmin: () => void;
}

const stages = [
  { title: 'يفهم أهدافك', subtitle: 'تعرف بسيط على اهتماماتك', Icon: Target },
  { title: 'يرشّح المناسب', subtitle: 'فرص مرتبطة بما تطمح له', Icon: Compass },
  { title: 'يسهّل المشاركة', subtitle: 'إجراءات بموافقتك', Icon: CalendarCheck2 },
];

export function LandingPage({
  theme, onToggleTheme, memberId, memberName, onEnterMember, onEnterAdmin,
}: LandingPageProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div dir="rtl" className="relative isolate min-h-[100dvh] overflow-x-clip bg-[#FFFAF5] text-[#1A1A1A] dark:bg-[#161820] dark:text-[#FFFAF5]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-[260px] top-10 h-[620px] w-[620px] rounded-full bg-[#2038E2]/[0.085] blur-[100px] dark:bg-[#4E63E5]/15" />
        <div className="absolute -left-[240px] top-[270px] h-[580px] w-[580px] rounded-full bg-[#FF5A00]/[0.075] blur-[110px] dark:bg-[#FF7C40]/10" />
        <div className="absolute inset-0 opacity-[0.28] dark:opacity-[0.12] [background-image:radial-gradient(#5770A3_0.7px,transparent_0.7px)] [background-size:22px_22px]" />
      </div>

      <header className="sticky top-0 z-30 border-b border-[#1A1A1A]/[0.07] bg-[#FFFAF5]/80 backdrop-blur-2xl dark:border-white/10 dark:bg-[#161820]/80">
        <div className="relative mx-auto flex h-[78px] w-full max-w-[1232px] items-center justify-between gap-3 px-4 sm:px-8">
          <BrandLogo size="sm" />
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="hidden text-xs font-medium text-[#657083] dark:text-[#B1BDCE] md:inline">تجربة عضوية أكثر ذكاءً</span>
            <SunMoonThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={onEnterMember}
              className="hidden min-h-11 items-center gap-2 rounded-2xl bg-[#2038E2] px-3.5 py-2.5 text-xs font-bold text-white shadow-[0_6px_20px_-8px_rgba(32,56,226,.6)] transition-colors hover:bg-[#172CC8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2038E2] sm:inline-flex sm:px-5 sm:text-sm"
            >
              <span>دخول التجربة</span>
              <ArrowUpLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto grid w-full max-w-[1232px] grid-cols-1 items-center gap-10 px-5 pb-16 pt-11 sm:px-8 sm:pt-16 lg:min-h-[min(800px,calc(100dvh-78px))] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <section className="min-w-0" aria-labelledby="landing-title">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2038E2]/15 bg-white/80 px-4 py-2 text-xs font-bold text-[#2038E2] shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/10 dark:text-[#C8D7FF]">
              <Sparkles className="h-4 w-4" /> تجربة عضو مبنية على ما يهمّه
            </span>
            <h1 id="landing-title" className="mt-7 max-w-[660px] text-[clamp(2.35rem,5.5vw,4.4rem)] font-bold leading-[1.2] tracking-[-0.02em] text-balance">
              كل عضو له طموح.
              <span className="mt-1 block text-[#2038E2] dark:text-[#91AEFF]">ولمّاح يعرف من وين يبدأ.</span>
            </h1>
            <p className="mt-6 max-w-[540px] text-[16px] leading-[1.95] text-[#596273] dark:text-[#D1D5DF] sm:text-lg">
              تجربة ذكية تربط أهداف أعضاء الجمعية بالفعاليات والفرص المناسبة،
              وتساعد الإدارة على اكتشاف الاحتياجات وتحويلها إلى مبادرات قابلة للمراجعة.
            </p>
          </motion.div>

          <div className="mt-9 grid grid-cols-3 gap-2 sm:gap-3" aria-label="كيف تبدأ تجربة لمّاح">
            {stages.map(({ title, subtitle, Icon }, i) => (
              <div key={title} className="rounded-2xl border border-[#1A1A1A]/[0.075] bg-white/70 p-3 shadow-[0_12px_32px_-25px_rgba(26,36,80,.45)] backdrop-blur-lg dark:border-white/10 dark:bg-white/[0.055] sm:p-4">
                <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9EEFF] text-[#2038E2] dark:bg-white/10 dark:text-[#B2C9FF]">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <p className="text-[12px] font-bold text-[#263154] dark:text-[#F2F5FF] sm:text-sm">{title}</p>
                <p className="mt-1 hidden text-[12px] leading-relaxed text-[#737D8C] dark:text-[#AFB8C9] sm:block">{subtitle}</p>
                <span className="mt-2 block text-[11px] font-bold text-[#A0A8B8] dark:text-[#7C8AAB]">0{i + 1}</span>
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
          <div aria-hidden="true" className="absolute -inset-3 rounded-[36px] bg-gradient-to-br from-[#2038E2]/15 via-transparent to-[#FF5A00]/10 blur-xl" />
          <div className="relative overflow-hidden rounded-[30px] border border-[#CED4E9]/75 bg-white/90 p-5 shadow-[0_35px_95px_-36px_rgba(17,28,75,.3)] backdrop-blur-2xl dark:border-white/15 dark:bg-[#242632]/90 dark:shadow-[0_40px_90px_-42px_rgba(0,0,0,.8)] sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="mb-2 block text-[12px] font-bold text-[#3251B9] dark:text-[#AAC2FF]">بوابة أعضاء الجمعية</span>
                <h2 id="entry-title" className="text-2xl font-bold tracking-tight sm:text-[29px]">أهلًا بك في لمّاح</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#6C7587] dark:text-[#C3C9D7] sm:text-sm">ادخل كتجربة أولية، ثم ابدأ رحلة تتكيّف مع أهدافك.</p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E9EEFF] text-[#2038E2] dark:bg-[#33406E] dark:text-[#BCD1FF]">
                <Fingerprint className="h-6 w-6" />
              </span>
            </div>

            <div className="mt-7 rounded-[22px] border border-[#DFE4F3] bg-[#F8FAFF] p-4 dark:border-white/10 dark:bg-[#2D3041] sm:p-5">
              <div className="flex items-center gap-3">
                <MemberAvatar memberId={memberId} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-[#68768F] dark:text-[#B3C0DB]">حساب عضو تجريبي جاهز</p>
                  <p className="mt-1 truncate text-[17px] font-bold text-[#222A48] dark:text-white">{memberName}</p>
                  <p className="mt-1 text-[12px] text-[#778095] dark:text-[#BCC5D7]">بيانات تجريبية لأغراض التقييم</p>
                </div>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#35774A] dark:text-[#8ED2A6]" />
              </div>
            </div>

            <button
              type="button"
              onClick={onEnterMember}
              className="mt-5 flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#2038E2] px-5 text-[15px] font-bold text-white shadow-[0_12px_30px_-14px_rgba(32,56,226,.8)] transition-[background,transform] hover:-translate-y-0.5 hover:bg-[#172DCB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2038E2]"
            >
              <span>الدخول كتجربة عضو</span>
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="my-5 flex items-center gap-3 text-[12px] text-[#A0A7B5] dark:text-[#9AA5BD]">
              <span className="h-px flex-1 bg-[#E3E6EF] dark:bg-white/10" />
              <span>أو</span>
              <span className="h-px flex-1 bg-[#E3E6EF] dark:bg-white/10" />
            </div>

            <button
              type="button"
              onClick={onEnterAdmin}
              className="flex min-h-13 w-full items-center justify-center gap-2.5 rounded-2xl border border-[#CBD3E8] bg-white px-4 py-3 text-[14px] font-bold text-[#2C3A71] transition-colors hover:bg-[#F3F5FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2038E2] dark:border-white/20 dark:bg-white/5 dark:text-[#D6E2FF] dark:hover:bg-white/10"
            >
              <ShieldCheck className="h-[19px] w-[19px]" />
              <span>استكشاف لوحة إدارة الجمعية</span>
            </button>

            <p className="mt-6 flex items-start gap-2 rounded-xl bg-[#F4F6FB] p-3 text-[12px] leading-[1.8] text-[#687285] dark:bg-white/5 dark:text-[#B9C4D8]">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#4164CA]" />
              الدخول هنا تجريبي ولا يطلب كلمة مرور. الربط بحسابات عضوية الجمعية الرسمية مرحلة مستقبلية.
            </p>
          </div>
        </motion.section>
      </main>

      <footer className="relative border-t border-[#1A1A1A]/[0.07] px-5 py-5 text-center text-[12px] leading-relaxed text-[#7A8190] dark:border-white/10 dark:text-[#AEB7C9]">
        لمّاح — نموذج أولي مستقل لتصوّر تجربة أعضاء الجمعية · البيانات المعروضة تجريبية
      </footer>
    </div>
  );
}

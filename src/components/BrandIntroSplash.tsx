import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BrandLogo } from './BrandLogo';

const SPLASH_SESSION_KEY = 'lammah_intro_seen_v1';

function firstVisitThisSession() {
  if (typeof window === 'undefined') return false;
  try { return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1'; }
  catch { return true; }
}

export function BrandIntroSplash() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(firstVisitThisSession);

  useEffect(() => {
    if (!visible) return;
    const duration = reduced ? 220 : 1900;
    const done = window.setTimeout(() => setVisible(false), duration);
    try { window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1'); }
    catch { /* Intro is decorative and does not need storage access. */ }
    return () => window.clearTimeout(done);
  }, [reduced, visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="lammah-splash"
          role="status"
          aria-label="جاري فتح لمّاح"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.36 } }}
          className="fixed inset-0 z-[120] isolate flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[var(--cxa-ink)] text-[var(--cxa-white)]"
        >
          <span aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_32%,rgba(61,61,150,.32),transparent_58%),radial-gradient(ellipse_at_20%_82%,rgba(154,106,30,.2),transparent_50%)]" />
          <motion.div
            aria-hidden
            className="absolute -left-[20%] -top-[40%] h-[110vh] w-[75vw] rounded-full bg-[var(--cxa-indigo)]/35 blur-[90px]"
            animate={reduced ? undefined : { x: ['-6%', '14%', '-6%'], y: ['-4%', '14%', '-4%'], rotate: [-16, 15, -16] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            aria-hidden
            className="absolute -right-[24%] -bottom-[40%] h-[108vh] w-[86vw] rounded-full bg-[var(--cxa-indigo)]/30 blur-[90px]"
            animate={reduced ? undefined : { x: ['3%', '-12%', '3%'], y: ['2%', '-13%', '2%'] }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            aria-hidden
            className="absolute left-[26%] top-[45%] h-[48vh] w-[45vw] rounded-full bg-[var(--cxa-indigo)]/30 blur-[85px]"
            animate={reduced ? undefined : { x: ['-12%', '10%', '-12%'], opacity: [0.4, 0.85, 0.4] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="relative z-10 flex flex-col items-center gap-5 px-5 text-center">
            <img src="/brand/cxa-logo-white.svg" alt="جمعية تجربة العميل" className="block w-[160px] h-auto object-contain" />
            <motion.div
              initial={reduced ? false : { opacity: 0, scale: 0.72, y: 26 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex h-28 w-28 items-center justify-center drop-shadow-[0_22px_40px_rgba(35,91,219,.38)] sm:h-32 sm:w-32"
            >
              <div className="scale-[1.32]">
                <BrandLogo compact size="lg" onDark />
              </div>
            </motion.div>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : 0.62 }}
            >
              <h1 className="text-[clamp(3.2rem,12vw,5.1rem)] font-bold leading-tight tracking-tight">لمّاح</h1>
              <p className="mt-1 text-sm font-medium text-[var(--cxa-gold)] sm:text-base">تجربة أعضاء تبدأ بفهمك</p>
            </motion.div>
          </div>
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute bottom-[max(24px,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/20 bg-black/15 px-5 py-2.5 text-xs text-white/80 backdrop-blur-md hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            تخطي المقدمة
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

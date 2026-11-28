import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../context/LammahContext';

interface SunMoonThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

const stars = [
  { left: '17%', top: '22%', size: 2.4 },
  { left: '75%', top: '18%', size: 1.8 },
  { left: '68%', top: '72%', size: 2.2 },
  { left: '29%', top: '69%', size: 1.6 },
];

export function SunMoonThemeToggle({ theme, onToggle }: SunMoonThemeToggleProps) {
  const reduced = useReducedMotion();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
      aria-pressed={isDark}
      title={isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
      className="group relative isolate inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#1A1A1A]/10 shadow-sm outline-none transition-[box-shadow,transform] duration-300 hover:scale-105 focus-visible:ring-2 focus-visible:ring-[#2038E2] focus-visible:ring-offset-2 dark:border-white/20 sm:h-12 sm:w-12"
    >
      <span className={`absolute inset-0 transition-opacity duration-500 ${isDark ? 'opacity-100' : 'opacity-0'} bg-gradient-to-b from-[#090F2A] via-[#1A2557] to-[#34336C]`} />
      <span className={`absolute inset-0 transition-opacity duration-500 ${isDark ? 'opacity-0' : 'opacity-100'} bg-gradient-to-b from-[#59AFFF] via-[#A6D6FF] to-[#E9F5FF]`} />
      {stars.map((star, index) => (
        <span
          key={index}
          aria-hidden
          className={`absolute rounded-full bg-white transition-opacity duration-300 ${isDark ? 'opacity-90' : 'opacity-0'}`}
          style={{ left: star.left, top: star.top, width: star.size, height: star.size }}
        />
      ))}
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="moon"
            className="relative z-10 flex items-center justify-center text-[#FFE8A8]"
            initial={reduced ? false : { opacity: 0, x: -22, y: 25, rotate: -90, scale: 0.7 }}
            animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, x: -18, y: 24, rotate: 80, scale: 0.75 }}
            transition={{ duration: reduced ? 0 : 0.38, ease: 'easeOut' }}
          >
            <Moon className="h-6 w-6 fill-current drop-shadow-[0_0_8px_rgba(255,228,151,0.45)]" strokeWidth={1.4} />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            className="relative z-10 flex items-center justify-center text-[#FF921F]"
            initial={reduced ? false : { opacity: 0, x: 22, y: 25, rotate: 90, scale: 0.7 }}
            animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, x: 18, y: 24, rotate: -80, scale: 0.75 }}
            transition={{ duration: reduced ? 0 : 0.38, ease: 'easeOut' }}
          >
            <Sun className="h-6 w-6 drop-shadow-[0_0_8px_rgba(255,155,55,0.5)]" strokeWidth={2.4} />
          </motion.span>
        )}
      </AnimatePresence>
      <span className="sr-only">{isDark ? 'الوضع الداكن مفعّل' : 'الوضع الفاتح مفعّل'}</span>
    </button>
  );
}

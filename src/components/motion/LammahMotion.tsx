import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const LAMMAH_EASE = [0.16, 1, 0.3, 1] as const;

export const LAMMAH_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 30,
  mass: 0.8,
};

/**
 * Smooth page container transition for switching routes cleanly.
 */
export function PageTransition({
  children,
  pageKey,
  className = '',
}: {
  children: React.ReactNode;
  pageKey: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      key={pageKey}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: LAMMAH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Moderate stagger wrapper inspired by MagicUI / Motion patterns.
 */
export function StaggerGrid({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.055,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      variants={
        prefersReduced
          ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
          : {
              hidden: { opacity: 0, y: 12 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.32, ease: LAMMAH_EASE },
              },
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth spring-eased numeric count-up for KPIs and points balances.
 */
export function AnimatedCounter({
  value,
  decimals = 0,
  suffix = '',
  className = '',
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }

    const from = prevRef.current;
    const to = value;
    if (from === to) return;

    const duration = 520;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (to - from) * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(to);
        prevRef.current = to;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, prefersReduced]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();
  return (
    <span className={`tabular-nums ${className}`}>
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Animated progress bar using transform/scaleX for smooth 60fps performance in RTL.
 */
export function AnimatedProgressBar({
  percent,
  heightClass = 'h-2',
  trackClass = 'bg-[var(--cxa-mist)]/70 dark:bg-[var(--cxa-ink)]',
  fillClass = 'bg-gradient-to-l from-[var(--cxa-indigo)] to-[var(--cxa-indigo)]',
}: {
  percent: number;
  heightClass?: string;
  trackClass?: string;
  fillClass?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const prefersReduced = useReducedMotion();

  return (
    <div className={`w-full ${heightClass} rounded-full overflow-hidden ${trackClass}`}>
      <motion.div
        initial={prefersReduced ? { scaleX: clamped / 100 } : { scaleX: 0 }}
        animate={{ scaleX: clamped / 100 }}
        transition={{ duration: 0.65, ease: LAMMAH_EASE }}
        style={{ transformOrigin: 'right center' }}
        className={`h-full w-full rounded-full ${fillClass}`}
      />
    </div>
  );
}

/**
 * Precision SVG Radial Ring Progress indicator for goals, levels, and executive ratios.
 */
export function RadialRingProgress({
  percent,
  size = 64,
  strokeWidth = 6,
  trackColor = 'rgba(35,34,78, 0.12)',
  gradientId = 'lammahRing',
  fromColor = 'var(--cxa-indigo)',
  toColor = 'var(--cxa-indigo)',
  label,
  sublabel,
  labelClassName = 'text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]',
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  gradientId?: string;
  fromColor?: string;
  toColor?: string;
  label?: React.ReactNode;
  sublabel?: string;
  labelClassName?: string;
}) {
  const prefersReduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          initial={
            prefersReduced
              ? { strokeDashoffset: dashOffset }
              : { strokeDashoffset: circumference }
          }
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.85, ease: LAMMAH_EASE }}
        />
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={fromColor} />
            <stop offset="100%" stopColor={toColor} />
          </linearGradient>
        </defs>
      </svg>
      {(label !== undefined || sublabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          {label !== undefined && (
            <span className={`font-mono tabular-nums leading-none ${labelClassName}`}>
              {label}
            </span>
          )}
          {sublabel && (
            <span className="text-[10px] text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)] mt-0.5 leading-none">{sublabel}</span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Architectural geometric grid backdrop with soft radial fade mask (Magic UI / 21st.dev inspired).
 */
export function ArchitecturalGridPattern({
  className = '',
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{
        maskImage: 'radial-gradient(85% 85% at 50% 35%, black 35%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(85% 85% at 50% 35%, black 35%, transparent 100%)',
      }}
    >
      <defs>
        <pattern
          id={light ? 'lammah-arch-grid-light' : 'lammah-arch-grid-dark'}
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke={light ? 'rgba(35,34,78, 0.05)' : 'rgba(255, 230, 208, 0.07)'}
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${light ? 'lammah-arch-grid-light' : 'lammah-arch-grid-dark'})`}
      />
    </svg>
  );
}

/**
 * Signature Lammah AI Orb — multi-layered luminous geometric presence with orbital ring.
 */
/**
 * Friendly two-eyed Lammah agent, adapted from the supplied avatar reference.
 * Uses the association's design tokens, not its protected logo.
 * The three states are decorative only; reduced-motion users see a static orb.
 */
export function LammahOrb({
  state = 'idle',
  size = 'md',
}: {
  state?: 'idle' | 'thinking' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const reducedMotion = useReducedMotion();
  const sizes = { sm: 36, md: 46, lg: 64, xl: 84 } as const;
  const diameter = sizes[size];
  const eyeWidth = Math.max(3.5, diameter * 0.078);
  const eyeHeight = Math.max(6, diameter * 0.125);
  const gap = diameter * 0.15;
  const thinking = state === 'thinking';

  return (
    <span
      role="img"
      aria-label={thinking ? 'لمّاح يحلّل طلبك' : state === 'success' ? 'لمّاح أكمل الإجراء' : 'مساعد لمّاح الذكي'}
      className="relative inline-flex shrink-0 items-center justify-center align-middle"
      style={{ width: diameter, height: diameter }}
    >
      {/* Subtle breathing glow. Kept behind the orb to preserve legibility. */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-[-16%] rounded-full blur-lg"
        style={{ background: 'var(--cxa-indigo)', opacity: 0.16 }}
        animate={reducedMotion ? undefined : { scale: thinking ? [0.95, 1.3, 0.95] : [1, 1.16, 1], opacity: thinking ? [0.15, 0.28, 0.15] : [0.13, 0.2, 0.13] }}
        transition={{ duration: thinking ? 1.6 : 3.5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.span
        aria-hidden="true"
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full"
        style={{
          background: 'radial-gradient(circle at 34% 24%, color-mix(in srgb, var(--cxa-white) 75%, var(--cxa-lavender)) 0%, color-mix(in srgb, var(--cxa-lavender) 68%, var(--cxa-indigo)) 29%, var(--cxa-indigo) 76%, color-mix(in srgb, var(--cxa-indigo) 87%, var(--cxa-ink)) 100%)',
          boxShadow: '0 9px 22px -10px rgba(61,61,150,.37), inset 0 1px 2px rgba(255,255,255,.32)',
        }}
        animate={reducedMotion ? undefined : thinking
          ? { y: [0, -3, 0], scale: [1, 1.055, 1], rotate: [0, -2, 0] }
          : state === 'success'
            ? { y: [0, -5, 0], scale: [1, 1.12, 1] }
            : { y: [0, -3, 0, -1, 0], rotate: [0, -2, 0, 2, 0], scale: [1, 1.015, 1, 1.025, 1] }}
        transition={{ duration: thinking ? 1.8 : state === 'success' ? 0.9 : 4.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ background: 'radial-gradient(ellipse at 28% 18%, rgba(255,255,255,.40), transparent 56%)' }}
        />
        <motion.span
          className="relative flex items-center justify-center"
          style={{ gap, transform: 'translateY(-5%)' }}
          animate={reducedMotion ? undefined : { x: thinking ? [0, 1.2, 0, -1.2, 0] : [0, 0, 1, 0, -1, 0] }}
          transition={{ duration: thinking ? 2.2 : 5.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {[0, 1].map((eye) => (
            <motion.span
              key={eye}
              className="block shrink-0 rounded-full bg-white"
              style={{ width: eyeWidth, height: eyeHeight, boxShadow: '0 0 7px rgba(255,255,255,.45)', transformOrigin: 'center' }}
              animate={reducedMotion ? undefined : { scaleY: [1, 1, 1, 0.09, 1, 1] }}
              transition={{
                duration: thinking ? 2.9 : 4.9,
                times: [0, 0.73, 0.86, 0.89, 0.94, 1],
                repeat: Infinity,
                delay: eye * 0.035,
                ease: 'easeInOut',
              }}
            />
          ))}
        </motion.span>
      </motion.span>
    </span>
  );
}

/**
 * Clean skeleton state for AI processing / async feedback summaries.
 */
export function ThinkingSkeleton({ label }: { label: string }) {
  return (
    <div className="lammah-card rounded-[var(--cxa-radius-md)] p-4 space-y-3 max-w-md w-full">
      <div className="flex items-center gap-3">
        <LammahOrb state="thinking" size="sm" />
        <span className="text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]">
          {label}
        </span>
      </div>
      <div className="space-y-2">
        <div className="h-2.5 w-11/12 rounded-full lammah-skeleton" />
        <div className="h-2.5 w-8/12 rounded-full lammah-skeleton" />
        <div className="h-2.5 w-6/12 rounded-full lammah-skeleton" />
      </div>
    </div>
  );
}

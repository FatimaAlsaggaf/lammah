import React, { useEffect, useId, useRef, useState } from 'react';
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
/**
 * Lammah's agent avatar, adapted from the supplied 21st.dev Avatar component.
 * Keeps the original centered radial light, subtle dual grain, soft shadows and
 * 3.6-second blinking. Its gradient is an expressive extension of CXA indigo; official brand tokens and artwork are unchanged.
 * This is a display component; it doesn't change the agent's behavior.
 */
export function LammahOrb({
  state = 'idle',
  size = 'md',
}: {
  state?: 'idle' | 'thinking' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const reducedMotion = useReducedMotion();
  const uid = useId().replace(/\W/g, '');
  const noiseId = `lammah-avatar-noise-${uid}`;
  const grainId = `lammah-avatar-grain-${uid}`;
  const dimensions = {
    sm: { orb: 36, eyeWidth: 4, eyeHeight: 6, eyeGap: 7, eyeLift: -2 },
    md: { orb: 46, eyeWidth: 6, eyeHeight: 10, eyeGap: 10, eyeLift: -2 },
    lg: { orb: 64, eyeWidth: 8, eyeHeight: 12, eyeGap: 14, eyeLift: -4 },
    xl: { orb: 84, eyeWidth: 10, eyeHeight: 15, eyeGap: 18, eyeLift: -4 },
  } as const;
  const d = dimensions[size];

  return (
    <motion.span
      role="img"
      aria-label={state === 'thinking' ? 'لمّاح يحلّل طلبك' : state === 'success' ? 'لمّاح أكمل الإجراء' : 'مساعد لمّاح الذكي'}
      data-lammah-agent-avatar
      data-agent-state={state}
      className="relative inline-flex shrink-0 items-center justify-center align-middle"
      style={{ width: d.orb, height: d.orb }}
      whileHover={reducedMotion ? undefined : { scale: 1.12 }}
      whileTap={reducedMotion ? undefined : { scaleX: 1.12, scaleY: .90 }}
      transition={{ type: 'tween', duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-[-14%] rounded-full blur-md"
        style={{ background: '#4F46E5', opacity: 0.16 }}
        animate={reducedMotion ? undefined : state === 'thinking'
          ? { scale: [1, 1.13, 1], opacity: [0.11, 0.2, 0.11] }
          : { scale: [1, 1.08, 1], opacity: [0.10,0.17,0.10] }}
        transition={{ duration: 1.8, ease: 'easeInOut', repeat: Infinity }}
      />

      <motion.span
        aria-hidden="true"
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full"
        style={{
          // The original 21st.dev color stops are mapped to CXA indigo.
          background: 'radial-gradient(circle at 50% 45%, #2F2AA8 0%, #4F46E5 38%, #8A84FF 68%, #EAE8FF 100%)',
          boxShadow: '0 0 4px 0 rgba(79,70,229,.42), 0 0 18px 6px rgba(79,70,229,.22), inset 0 0 0 1px rgba(255,255,255,.08)',
        }}
        animate={reducedMotion ? undefined : state === 'thinking'
          ? { scale: [1, 1.025, 1] }
          : state === 'success'
            ? { scale: [1, 1.09, 1] }
            : { y: [0,-1.8,0], scale: [1,1.015,1] }}
        transition={{ duration: state === 'thinking' ? 1.8 : state === 'success' ? 0.7 : 3.6, ease: 'easeInOut', repeat: state === 'thinking' ? Infinity : 0 }}
      >
        {/* Same two low-opacity, unique SVG turbulence textures as the reference. */}
        <svg
          className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
          width="100%" height="100%" aria-hidden="true"
        >
          <defs>
            <filter id={noiseId} x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>
          <rect width="100%" height="100%" filter={`url(#${noiseId})`} />
        </svg>
        <svg
          className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
          width="100%" height="100%" aria-hidden="true"
        >
          <defs>
            <filter id={grainId} x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="3.2" numOctaves="1" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>
          <rect width="100%" height="100%" filter={`url(#${grainId})`} />
        </svg>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 30% 24%, rgba(255,255,255,.75) 0%, rgba(255,255,255,.1) 50%, transparent 70%)' }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 blur-[1px]"
          style={{ background: 'radial-gradient(circle at 62% 68%, rgba(0,0,0,.18) 0%, transparent 55%)' }}
        />

        <span
          aria-hidden="true"
          className="relative z-10 flex items-center justify-center"
          style={{ gap: d.eyeGap, transform: `translateY(${d.eyeLift}px)` }}
        >
          {[0, 1].map((eye) => (
            <span
              key={eye}
              className="lammah-avatar-eye block shrink-0 rounded-full"
              style={{
                width: d.eyeWidth,
                height: d.eyeHeight,
                background: 'linear-gradient(135deg, var(--cxa-white) 0%, var(--cxa-mist) 100%)',
                animation: reducedMotion ? 'none' : `lammah-avatar-blink 3.6s ease-in-out ${eye * 60}ms infinite`,
              }}
            />
          ))}
        </span>
      </motion.span>
    </motion.span>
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

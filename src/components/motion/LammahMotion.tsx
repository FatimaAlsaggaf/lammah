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
export function LammahOrb({state='idle',size='md'}:{state?:'idle'|'thinking'|'success';size?:'sm'|'md'|'lg'|'xl'}){
 const reduce=useReducedMotion();const id=useId().replace(/\W/g,'');const d={sm:36,md:48,lg:68,xl:96}[size];
 return <motion.span role="img" aria-label={state==='thinking'?'لمّاح يفكر':'مساعد لمّاح'} data-lammah-agent-avatar data-agent-state={state} className="relative inline-flex shrink-0 items-center justify-center align-middle" style={{width:d,height:d}} whileHover={reduce?undefined:{scale:1.07}} whileTap={reduce?undefined:{scale:.94}}>
 <motion.span aria-hidden className="absolute inset-0 rounded-full bg-[#9184E8]/25 blur-md" animate={reduce?undefined:{scale:state==='thinking'?[.9,1.25,.9]:[.95,1.12,.95],opacity:[.35,.75,.35]}} transition={{duration:state==='thinking'?1.5:3.4,repeat:Infinity,ease:'easeInOut'}}/>
 <motion.svg aria-hidden viewBox="0 0 100 100" className="relative overflow-visible drop-shadow-[0_6px_9px_#4B45B533]" width={d} height={d} animate={reduce?undefined:state==='success'?{y:[0,-5,0],scale:[1,1.06,1]}:state==='thinking'?{y:[0,-3,0],rotate:[-3,3,-3]}:{y:[0,-2,0]}} transition={{duration:state==='thinking'?1.6:3.2,repeat:state==='success'?0:Infinity,ease:'easeInOut'}}>
 <defs><linearGradient id={id+'body'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#F4F1FF"/><stop offset=".43" stopColor="#A39BEE"/><stop offset="1" stopColor="#5146B4"/></linearGradient><linearGradient id={id+'face'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#5148B8"/><stop offset="1" stopColor="#27235F"/></linearGradient></defs>
 <motion.path d="M50 21V12" stroke="#8175D9" strokeWidth="4" strokeLinecap="round"/><circle cx="50" cy="10" r="5" fill="#C9C1FF" stroke="#8B7DE0" strokeWidth="1.5"/>
 <rect x="9" y="38" width="12" height="25" rx="6" fill="#8E80E0"/><rect x="79" y="38" width="12" height="25" rx="6" fill="#8E80E0"/>
 <rect x="16" y="21" width="68" height="63" rx="27" fill={'url(#'+id+'body)'} stroke="#C6BDF5" strokeWidth="1.5"/>
 <rect x="25" y="33" width="50" height="37" rx="17" fill={'url(#'+id+'face)'}/>
 <path d="M32 37c5-3 11-4 17-3" stroke="white" strokeOpacity=".2" strokeWidth="2" strokeLinecap="round"/>
 {[40,60].map(x=><motion.rect key={x} x={x-3.5} y="43" width="7" height="12" rx="3.5" fill="#F7F4FF" animate={reduce?undefined:{scaleY:[1,1,.12,1,1]}} style={{originX:x+'px',originY:'49px'}} transition={{duration:3.9,times:[0,.79,.83,.88,1],repeat:Infinity}}/>)}
 <motion.path d="M46 59q4 3 8 0" stroke="#DAD4FF" strokeWidth="2" fill="none" strokeLinecap="round"/>
 <path d="M36 76h28" stroke="white" strokeOpacity=".38" strokeWidth="2" strokeLinecap="round"/>
 </motion.svg></motion.span>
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

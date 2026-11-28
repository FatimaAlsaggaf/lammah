import React from 'react';
import baqeetLogoUrl from '../assets/images/baqeet_hub_logo.png';

interface BrandLogoProps {
  /** Whether the logo sits on a dark/hero background */
  onDark?: boolean;
  /** Render compact icon-only mark (for tight slots) */
  compact?: boolean;
  /** Visual size preset */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({
  onDark = false,
  compact = false,
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const iconDims =
    size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12 sm:w-14 sm:h-14';

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <div
        className={`${iconDims} rounded-2xl bg-[#FFFAF5] p-1.5 flex items-center justify-center shrink-0 border border-[#1A1A1A]/10 dark:border-[#FFE6D0]/15 shadow-xs`}
      >
        <img
          src={baqeetLogoUrl}
          alt="شعار لمّاح"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain block select-none"
        />
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-[25px] sm:text-[27px] font-bold tracking-tight whitespace-nowrap ${
              onDark ? 'text-[#FFFAF5]' : 'text-[#1A1A1A] dark:text-[#FFFAF5]'
            }`}
          >
            لمّاح
          </span>
          <span
            className={`text-[11px] font-medium whitespace-nowrap mt-0.5 ${
              onDark ? 'text-[#FFE6D0]/85' : 'text-[#5C554E] dark:text-[#D6CEC6]'
            }`}
          >
            تجربة أعضاء الجمعية
          </span>
        </div>
      )}
    </div>
  );
}

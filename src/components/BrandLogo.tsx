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
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <div
        className={`${iconDims} rounded-xl bg-[#FFFAF5] p-1 flex items-center justify-center shrink-0 border border-[#1A1A1A]/10 dark:border-[#FFE6D0]/15 shadow-xs`}
      >
        <img
          src={baqeetLogoUrl}
          alt="شعار باقيت هب | Baqeet Hub"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain block select-none"
        />
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-[17px] font-bold tracking-tight whitespace-nowrap ${
              onDark ? 'text-[#FFFAF5]' : 'text-[#1A1A1A] dark:text-[#FFFAF5]'
            }`}
          >
            Baqeet Hub
          </span>
          <span
            className={`text-[11px] font-medium whitespace-nowrap mt-0.5 ${
              onDark ? 'text-[#FFE6D0]/85' : 'text-[#5C554E] dark:text-[#D6CEC6]'
            }`}
          >
            لمّاح · تجربة الأعضاء
          </span>
        </div>
      )}
    </div>
  );
}

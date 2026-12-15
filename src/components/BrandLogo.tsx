import React from 'react';
import lammahLogoUrl from '../assets/images/lammah_brand_mark.png';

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
      <img
        src={lammahLogoUrl}
        alt="شعار لمّاح"
        referrerPolicy="no-referrer"
        className={`${iconDims} shrink-0 object-contain block select-none `}
      />

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-[25px] sm:text-[27px] font-bold tracking-tight whitespace-nowrap ${
              onDark ? 'text-[var(--cxa-white)]' : 'text-[var(--cxa-indigo)]'
            }`}
          >
            لمّاح
          </span>
          <span
            className={`text-[11px] font-medium whitespace-nowrap mt-0.5 ${
              onDark ? 'text-[var(--cxa-lavender)]' : 'text-[var(--cxa-slate)]'
            }`}
          >
            تجربة أعضاء الجمعية
          </span>
        </div>
      )}
    </div>
  );
}

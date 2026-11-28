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
        className={`${iconDims} shrink-0 object-contain block select-none drop-shadow-[0_4px_8px_rgba(32,56,226,0.10)]`}
      />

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

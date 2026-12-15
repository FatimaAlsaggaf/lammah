import React from 'react';
import { UserRound } from 'lucide-react';

interface MemberAvatarProps {
  memberId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Soft, fictional silhouettes rather than invented member photographs.
// Tints are derived from the association palette, never from a dark brown fill.
const backgrounds = [
  'linear-gradient(145deg, var(--cxa-indigo-soft), color-mix(in srgb, var(--cxa-lavender) 70%, white))',
  'linear-gradient(145deg, var(--cxa-warning-soft), color-mix(in srgb, var(--cxa-gold) 60%, white))',
  'linear-gradient(145deg, var(--cxa-success-soft), color-mix(in srgb, var(--cxa-indigo) 9%, white))',
  'linear-gradient(145deg, color-mix(in srgb, var(--cxa-indigo) 9%, white), var(--cxa-mist))',
  'linear-gradient(145deg, var(--cxa-paper), color-mix(in srgb, var(--cxa-amber) 13%, white))',
];

export function MemberAvatar({ memberId, size = 'md', className = '' }: MemberAvatarProps) {
  const hash = [...memberId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const dimensions = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
  const icon = size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full text-[var(--cxa-indigo)] shadow-sm ring-2 ring-white ${dimensions} ${className}`}
      style={{ background: backgrounds[hash % backgrounds.length] }}
    >
      <span className="pointer-events-none absolute -right-3 -top-4 h-10 w-10 rounded-full bg-white/40 blur-md" />
      <UserRound className={`relative z-10 ${icon}`} strokeWidth={1.65} />
    </span>
  );
}

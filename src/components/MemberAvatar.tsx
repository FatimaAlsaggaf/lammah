import React from 'react';
import { UserRound } from 'lucide-react';

interface MemberAvatarProps {
  memberId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const gradients = [
  'from-[#193AC7] via-[#4079F0] to-[#8AB0FF]',
  'from-[#854AA7] via-[#A97CDB] to-[#DEB5E9]',
  'from-[#137F88] via-[#2BA6A5] to-[#83D7CC]',
  'from-[#B66B37] via-[#E69C65] to-[#FFD2A6]',
  'from-[#A1496B] via-[#D8789C] to-[#F1B7D0]',
];

export function MemberAvatar({ memberId, size = 'md', className = '' }: MemberAvatarProps) {
  // Consistent neutral illustration for every demo member: no invented photograph or initials.
  const hash = [...memberId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const colors = gradients[hash % gradients.length];
  const dimensions = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
  const icon = size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${colors} text-white shadow-sm ring-1 ring-white/40 dark:ring-white/15 ${dimensions} ${className}`}
    >
      <span className="pointer-events-none absolute -right-3 -top-4 h-9 w-9 rounded-full bg-white/20 blur-sm" />
      <UserRound className={`relative z-10 ${icon}`} strokeWidth={1.85} />
    </span>
  );
}

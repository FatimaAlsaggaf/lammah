import React from 'react';
import { UserRound } from 'lucide-react';

interface MemberAvatarProps {
  memberId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const gradients = [
  'from-[var(--cxa-indigo)] via-[var(--cxa-indigo)] to-[var(--cxa-indigo)]',
  'from-[var(--cxa-indigo)] via-[var(--cxa-indigo)] to-[var(--cxa-surface)]',
  'from-[var(--cxa-success-soft)] via-[var(--cxa-success-soft)] to-[var(--cxa-success-soft)]',
  'from-[var(--cxa-error-soft)] via-[var(--cxa-surface)] to-[var(--cxa-surface)]',
  'from-[var(--cxa-error-soft)] via-[var(--cxa-surface)] to-[var(--cxa-surface)]',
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
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[var(--cxa-radius-md)] bg-gradient-to-br ${colors} text-white shadow-sm ring-1 ring-white/40 dark:ring-white/15 ${dimensions} ${className}`}
    >
      <span className="pointer-events-none absolute -right-3 -top-4 h-9 w-9 rounded-full bg-white/20 blur-sm" />
      <UserRound className={`relative z-10 ${icon}`} strokeWidth={1.85} />
    </span>
  );
}

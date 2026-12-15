import React from 'react';

/** The association's official artwork is always used unchanged. */
export function AssociationLogo({ className = '' }: { className?: string }) {
  return (
    <img
      src="/brand/cxa-logo-indigo.svg"
      alt="جمعية تجربة العميل"
      className={`block h-auto w-[120px] sm:w-[152px] shrink-0 object-contain ${className}`}
    />
  );
}

import React from 'react';

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

export const Kbd: React.FC<KbdProps> = ({ children, className = '', ...props }) => (
  <kbd
    className={`px-1.5 py-0.5 text-[10px] font-mono font-medium bg-[var(--surface-inset)] border border-[var(--border-default)] rounded shadow-sm text-[var(--text-secondary)] ${className}`}
    {...props}
  >
    {children}
  </kbd>
);

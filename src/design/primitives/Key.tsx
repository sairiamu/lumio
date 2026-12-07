import React from 'react';

export interface KeyProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  pressed?: boolean;
  children: React.ReactNode;
}

export const Key: React.FC<KeyProps> = ({ active, pressed, children, className = '', style, ...props }) => {
  return (
    <button
      className={`relative px-3 py-1.5 rounded-[var(--borderRadius-sm)] font-medium text-xs transition-all duration-100 select-none flex items-center justify-center gap-1.5 ${
        active || pressed
          ? 'bg-[var(--surface-inset)] text-[var(--text-primary)] translate-y-px shadow-[var(--instrument-key-pressed)]'
          : 'bg-[var(--surface-raised)] text-[var(--text-primary)] shadow-[var(--instrument-key)] hover:bg-[var(--surface-panel)]'
      } focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary-default)] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ${className}`}
      style={{
        border: '1px solid var(--border-control)',
        ...style
      }}
      {...props}
    >
      {active && (
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-secondary-default)] shadow-[0_0_6px_var(--accent-secondary-default)] shrink-0" />
      )}
      {children}
    </button>
  );
};

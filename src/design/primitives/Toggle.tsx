import React from 'react';

export interface ToggleProps {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
  'aria-label'?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  pressed,
  onPressedChange,
  size = 'md',
  disabled = false,
  children,
  className = '',
  'aria-label': ariaLabel,
}) => {
  const sizeStyles = {
    sm: 'px-2.5 py-1 text-xs rounded-[var(--borderRadius-md)]',
    md: 'px-3.5 py-1.5 text-sm rounded-[var(--borderRadius-lg)]',
    lg: 'px-4 py-2 text-base rounded-[var(--borderRadius-xl)]',
  };

  const stateStyles = pressed
    ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] shadow-inner translate-y-[1px]'
    : 'bg-[var(--surface-raised)] text-[var(--text-secondary)] border border-[var(--border-control)] hover:bg-[var(--surface-inset)] shadow-[var(--elevation-1)]';

  return (
    <button
      type="button"
      role="switch"
      aria-pressed={pressed}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onPressedChange(!pressed)}
      className={`
        inline-flex items-center justify-center font-medium transition-all select-none cursor-pointer
        focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary-default)]
        disabled:opacity-50 disabled:pointer-events-none
        ${sizeStyles[size]}
        ${stateStyles}
        ${className}
      `}
    >
      {children}
    </button>
  );
};

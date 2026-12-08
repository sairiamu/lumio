import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Tooltip } from './Tooltip';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  pressed?: boolean;
  shortcut?: string;
  tooltip?: string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(({
  icon: Icon,
  label,
  size = 'md',
  active = false,
  pressed = false,
  shortcut,
  tooltip,
  className = '',
  disabled,
  ...props
}, ref) => {
  const sizeStyles = {
    sm: 'w-7 h-7 rounded-[var(--borderRadius-xs)]',
    md: 'w-9 h-9 rounded-[var(--borderRadius-sm)]',
    lg: 'w-11 h-11 rounded-[var(--borderRadius-md)]',
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4.5 h-4.5',
    lg: 'w-5.5 h-5.5',
  };

  const stateStyles = active || pressed
    ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] shadow-sm translate-y-[1px]'
    : 'bg-[var(--surface-raised)] text-[var(--text-secondary)] border border-[var(--border-control)] hover:bg-[var(--surface-inset)] hover:text-[var(--text-primary)] shadow-[var(--elevation-1)]';

  const buttonElement = (
    <button
      ref={ref}
      aria-label={label}
      disabled={disabled}
      className={`
        inline-flex items-center justify-center transition-all select-none cursor-pointer
        focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary-default)] focus-visible:ring-offset-2
        disabled:opacity-50 disabled:pointer-events-none
        ${sizeStyles[size]}
        ${stateStyles}
        ${className}
      `}
      {...props}
    >
      <Icon className={iconSizes[size]} />
    </button>
  );

  if (tooltip || shortcut) {
    return (
      <Tooltip content={tooltip || label} shortcut={shortcut}>
        {buttonElement}
      </Tooltip>
    );
  }

  return buttonElement;
});

IconButton.displayName = 'IconButton';

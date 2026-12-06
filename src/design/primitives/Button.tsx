import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  pressed?: boolean;
  icon?: LucideIcon;
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'secondary',
  size = 'md',
  pressed = false,
  icon: Icon,
  children,
  className = '',
  disabled,
  ...props
}, ref) => {
  const sizeStyles = {
    sm: 'px-2.5 py-1 text-xs gap-1.5 rounded-[var(--borderRadius-lg)]',
    md: 'px-3.5 py-1.5 text-sm gap-2 rounded-[var(--borderRadius-xl)]',
    lg: 'px-5 py-2.5 text-base gap-2.5 rounded-[var(--borderRadius-2xl)]',
  };

  const variantStyles = {
    primary: 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] hover:bg-[var(--accent-primary-hover)] active:bg-[var(--accent-primary-active)]',
    secondary: 'bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border-default)] hover:bg-[var(--surface-inset)]',
    danger: 'bg-[var(--status-danger)] text-[var(--text-on-accent)] hover:opacity-90',
    accent: 'bg-[var(--accent-secondary-default)] text-[var(--text-on-accent)] hover:bg-[var(--accent-secondary-hover)] active:bg-[var(--accent-secondary-active)]',
  };

  const pressStyles = pressed
    ? 'translate-y-[1px] shadow-[0_1px_1px_rgba(15,23,42,0.05)] bg-[var(--surface-inset)]'
    : 'shadow-[var(--elevation-1)]';

  return (
    <button
      ref={ref}
      disabled={disabled}
      className={`
        inline-flex items-center justify-center font-medium transition-all select-none cursor-pointer
        focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary-default)] focus-visible:ring-offset-2
        disabled:opacity-50 disabled:pointer-events-none
        ${sizeStyles[size]}
        ${variantStyles[variant]}
        ${pressStyles}
        ${className}
      `}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      <span>{children}</span>
    </button>
  );
});

Button.displayName = 'Button';

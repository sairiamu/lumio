import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({
  size = 'md',
  icon: Icon,
  className = '',
  disabled,
  ...props
}, ref) => {
  const sizeStyles = {
    sm: 'px-2 py-1 text-xs rounded-[var(--borderRadius-xs)]',
    md: 'px-3 py-1.5 text-sm rounded-[var(--borderRadius-sm)]',
    lg: 'px-4 py-2 text-base rounded-[var(--borderRadius-md)]',
  };

  return (
    <div className="relative flex items-center w-full">
      {Icon && (
        <span className="absolute left-3 text-[var(--text-muted)] pointer-events-none">
          <Icon className="w-4 h-4" />
        </span>
      )}
      <input
        ref={ref}
        disabled={disabled}
        className={`
          w-full bg-[var(--surface-inset)] border border-[var(--border-default)] text-[var(--text-primary)]
          placeholder:text-[var(--text-muted)] outline-none transition-all
          focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--accent-secondary-default)]/40
          disabled:opacity-50 disabled:pointer-events-none
          ${Icon ? 'pl-9' : ''}
          ${sizeStyles[size]}
          ${className}
        `}
        {...props}
      />
    </div>
  );
});

Input.displayName = 'Input';

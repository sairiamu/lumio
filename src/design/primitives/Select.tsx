import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'onChange'> {
  size?: 'sm' | 'md' | 'lg';
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({
  size = 'md',
  options,
  onChange,
  className = '',
  value,
  disabled,
  ...props
}, ref) => {
  const sizeStyles = {
    sm: 'px-2 py-1 text-xs rounded-[var(--borderRadius-md)] pr-7',
    md: 'px-3 py-1.5 text-sm rounded-[var(--borderRadius-lg)] pr-8',
    lg: 'px-4 py-2 text-base rounded-[var(--borderRadius-xl)] pr-10',
  };

  return (
    <div className="relative flex items-center w-full">
      <select
        ref={ref}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`
          w-full bg-[var(--surface-inset)] border border-[var(--border-default)] text-[var(--text-primary)]
          appearance-none outline-none transition-all cursor-pointer
          focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--accent-secondary-default)]/40
          disabled:opacity-50 disabled:pointer-events-none
          ${sizeStyles[size]}
          ${className}
        `}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[var(--surface-panel)] text-[var(--text-primary)]">
            {opt.label}
          </option>
        ))}
      </select>
      <span className="absolute right-2.5 text-[var(--text-muted)] pointer-events-none">
        <ChevronDown className="w-4 h-4" />
      </span>
    </div>
  );
});

Select.displayName = 'Select';

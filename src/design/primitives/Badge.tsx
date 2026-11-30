import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', children, className = '', ...props }) => {
  const variantStyles = {
    default: 'bg-[var(--surface-inset)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    success: 'bg-[var(--status-success)]/10 text-[var(--status-success)] border-[var(--status-success)]/30',
    warning: 'bg-[var(--status-warning)]/10 text-[var(--status-warning)] border-[var(--status-warning)]/30',
    danger: 'bg-[var(--status-danger)]/10 text-[var(--status-danger)] border-[var(--status-danger)]/30',
    info: 'bg-[var(--status-info)]/10 text-[var(--status-info)] border-[var(--status-info)]/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full border ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

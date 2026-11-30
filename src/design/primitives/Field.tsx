import React from 'react';

export interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const Field: React.FC<FieldProps> = ({
  label,
  error,
  hint,
  required,
  children,
  className = '',
}) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-[var(--text-secondary)]">
          {label}
          {required && <span className="text-[var(--status-danger)] ml-1">*</span>}
        </label>
      </div>
      {children}
      {error && <span className="text-[11px] text-[var(--status-danger)]">{error}</span>}
      {hint && !error && <span className="text-[11px] text-[var(--text-muted)]">{hint}</span>}
    </div>
  );
};

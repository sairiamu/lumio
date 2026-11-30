import React from 'react';

export interface PlateProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Plate: React.FC<PlateProps> = ({ children, className = '', style, ...props }) => {
  return (
    <div
      className={`px-2.5 py-1 rounded-[var(--borderRadius-xs)] font-mono text-[10px] uppercase tracking-wider select-none ${className}`}
      style={{
        backgroundColor: 'var(--surface-inset)',
        border: '1px solid var(--border-subtle)',
        color: 'var(--text-secondary)',
        boxShadow: 'var(--instrument-etched-text)',
        ...style
      }}
      {...props}
    >
      {children}
    </div>
  );
};

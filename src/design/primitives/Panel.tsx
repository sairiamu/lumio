import React from 'react';

export interface PanelProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 0 | 1 | 2 | 3;
  children: React.ReactNode;
}

export const Panel: React.FC<PanelProps> = ({ elevation = 2, children, className = '', ...props }) => {
  const elevationStyles = {
    0: 'bg-[var(--surface-panel)] border border-[var(--border-subtle)]',
    1: 'bg-[var(--surface-panel)] border border-[var(--border-default)] shadow-[var(--elevation-1)]',
    2: 'bg-[var(--surface-panel)] border border-[var(--border-default)] shadow-[var(--elevation-2)]',
    3: 'bg-[var(--surface-panel)] border border-[var(--border-strong)] shadow-[var(--elevation-3)]',
  };

  return (
    <div
      className={`rounded-[var(--borderRadius-2xl)] overflow-hidden flex flex-col ${elevationStyles[elevation]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

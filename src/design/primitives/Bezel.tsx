import React from 'react';

export interface BezelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Bezel: React.FC<BezelProps> = ({ children, className = '', style, ...props }) => {
  return (
    <div
      className={`p-3 rounded-[var(--borderRadius-md)] flex items-center gap-3 select-none ${className}`}
      style={{
        backgroundColor: 'var(--surface-panel)',
        boxShadow: 'var(--instrument-bezel), var(--elevation-3)',
        border: '1px solid var(--border-default)',
        ...style
      }}
      {...props}
    >
      {children}
    </div>
  );
};

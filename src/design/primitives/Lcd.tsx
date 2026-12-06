import React from 'react';

export interface LcdProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string | number;
  label?: string;
}

export const Lcd: React.FC<LcdProps> = ({ value, label, className = '', style, ...props }) => {
  return (
    <div
      className={`px-3 py-1 rounded-[var(--borderRadius-sm)] flex items-center gap-2 select-none ${className}`}
      style={{
        backgroundColor: 'var(--instrument-lcd-bg)',
        boxShadow: 'var(--instrument-lcd-shadow)',
        color: 'var(--instrument-lcd-fg)',
        border: '1px solid var(--border-default)',
        ...style
      }}
      {...props}
    >
      {label && <span className="text-[10px] text-[var(--text-muted)] font-mono uppercase">{label}</span>}
      <span className="font-mono font-bold text-xs tracking-wider tabular-nums">{value}</span>
    </div>
  );
};

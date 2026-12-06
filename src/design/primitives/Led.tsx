import React from 'react';

export interface LedProps extends React.HTMLAttributes<HTMLDivElement> {
  status?: 'off' | 'blue' | 'yellow' | 'ok' | 'warn' | 'error';
  label?: string;
}

export const Led: React.FC<LedProps> = ({ status = 'off', label, className = '', ...props }) => {
  const colorMap = {
    off: 'var(--instrument-led-off)',
    blue: 'var(--instrument-led-blue)',
    yellow: 'var(--instrument-led-yellow)',
    ok: 'var(--instrument-led-ok)',
    warn: 'var(--instrument-led-warn)',
    error: 'var(--instrument-led-error)',
  };

  const glowMap = {
    off: 'none',
    blue: '0 0 8px var(--instrument-led-blue)',
    yellow: '0 0 8px var(--instrument-led-yellow)',
    ok: '0 0 8px var(--instrument-led-ok)',
    warn: '0 0 8px var(--instrument-led-warn)',
    error: '0 0 8px var(--instrument-led-error)',
  };

  return (
    <div className={`flex items-center gap-2 select-none ${className}`} {...props}>
      <div
        className="w-3 h-3 rounded-full border border-white/20 shrink-0"
        style={{
          backgroundColor: colorMap[status],
          boxShadow: glowMap[status],
        }}
      />
      {label && <span className="text-[11px] font-mono text-[var(--text-muted)]">{label}</span>}
    </div>
  );
};

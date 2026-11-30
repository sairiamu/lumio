import React, { useState } from 'react';
import { Kbd } from './Kbd';

export interface TooltipProps {
  content: string | React.ReactNode;
  shortcut?: string;
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

export const Tooltip: React.FC<TooltipProps> = ({ content, shortcut, children, side = 'right' }) => {
  const [isVisible, setIsVisible] = useState(false);

  const sideStyles = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  };

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          role="tooltip"
          className={`
            absolute z-[200] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap
            bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border-default)]
            rounded-[var(--borderRadius-lg)] shadow-[var(--elevation-3)] pointer-events-none
            animate-in fade-in duration-150 flex items-center gap-2
            ${sideStyles[side]}
          `}
        >
          <span>{content}</span>
          {shortcut && <Kbd>{shortcut}</Kbd>}
        </div>
      )}
    </div>
  );
};

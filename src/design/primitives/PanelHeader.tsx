import React from 'react';
import { LucideIcon, X } from 'lucide-react';

export interface PanelHeaderProps {
  title: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
  onClose?: () => void;
  className?: string;
}

export const PanelHeader: React.FC<PanelHeaderProps> = ({
  title,
  icon: Icon,
  actions,
  onClose,
  className = '',
}) => {
  return (
    <div className={`px-4 py-3 border-b border-[var(--border-default)] flex items-center justify-between bg-[var(--surface-raised)] select-none ${className}`}>
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-[var(--accent-primary-default)]" />}
        <h3 className="font-sora font-semibold text-[13px] uppercase tracking-wider text-[var(--text-primary)]">
          {title}
        </h3>
      </div>
      <div className="flex items-center gap-2">
        {actions}
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 hover:bg-[var(--surface-inset)] rounded-[var(--borderRadius-md)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            aria-label="Close panel"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

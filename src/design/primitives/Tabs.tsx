import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface TabItem {
  id: string;
  label: string;
  icon?: LucideIcon;
}

export interface TabsProps {
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeId, onChange, className = '' }) => {
  return (
    <div
      role="tablist"
      className={`flex bg-[var(--surface-inset)] p-1 rounded-[var(--borderRadius-xl)] border border-[var(--border-subtle)] gap-1 ${className}`}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`
              flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-medium rounded-[var(--borderRadius-lg)]
              transition-all cursor-pointer select-none
              ${isActive
                ? 'bg-[var(--surface-raised)] text-[var(--text-primary)] shadow-[var(--elevation-1)] font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-raised)]/50'}
            `}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};

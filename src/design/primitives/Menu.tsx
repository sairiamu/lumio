import React, { useState, useRef, useEffect } from 'react';
import { LucideIcon } from 'lucide-react';
import { Kbd } from './Kbd';

export interface MenuItem {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  shortcut?: string;
  disabled?: boolean;
  divider?: boolean;
}

export interface MenuProps {
  trigger: React.ReactNode;
  items: MenuItem[];
  align?: 'left' | 'right';
}

export const Menu: React.FC<MenuProps> = ({ trigger, items, align = 'left' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <div onClick={() => setIsOpen(!isOpen)} role="button" aria-expanded={isOpen} tabIndex={0}>
        {trigger}
      </div>

      {isOpen && (
        <div
          role="menu"
          className={`
            absolute z-[250] mt-1.5 w-48 rounded-[var(--borderRadius-md)] bg-[var(--surface-panel)]
            border border-[var(--border-default)] shadow-[var(--elevation-3)] py-1.5
            animate-in fade-in zoom-in-95 duration-100
            ${align === 'right' ? 'right-0' : 'left-0'}
          `}
        >
          {items.map((item, index) => {
            if (item.divider) {
              return <hr key={index} className="my-1 border-[var(--border-subtle)] border-0 h-px w-full bg-[var(--border-subtle)]" />;
            }
            const Icon = item.icon;
            return (
              <button
                key={index}
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  if (!item.disabled) {
                    item.onClick();
                    setIsOpen(false);
                  }
                }}
                className={`
                  w-full px-3 py-1.5 text-left text-xs flex items-center justify-between
                  text-[var(--text-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--text-primary)]
                  disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer
                `}
              >
                <div className="flex items-center gap-2">
                  {Icon && <Icon className="w-4 h-4 text-[var(--text-muted)]" />}
                  <span>{item.label}</span>
                </div>
                {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

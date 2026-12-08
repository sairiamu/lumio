import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Key } from '../../design/primitives';

interface ToolButtonProps {
  icon: LucideIcon;
  label: string;
  isActive?: boolean;
  onClick: () => void;
  shortcut?: string;
}

export const ToolButton: React.FC<ToolButtonProps> = ({
  icon: Icon,
  label,
  isActive,
  onClick,
  shortcut
}) => {
  return (
    <Key
      active={isActive}
      onClick={onClick}
      title={`${label}${shortcut ? ` (${shortcut})` : ''}`}
      aria-label={label}
      aria-pressed={Boolean(isActive)}
      className="w-9 h-9 p-0 flex items-center justify-center rounded-[var(--borderRadius-md)] focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] transition-all duration-100"
    >
      <Icon size={18} />
    </Key>
  );
};

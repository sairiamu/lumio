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
      className="w-10 h-10 p-0 flex items-center justify-center rounded-[var(--borderRadius-md)]"
    >
      <Icon size={18} />
    </Key>
  );
};

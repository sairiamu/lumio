import React from 'react';
import { LucideIcon } from 'lucide-react';
import { IconButton } from '../../design/primitives';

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
    <IconButton
      icon={Icon}
      label={label}
      active={isActive}
      onClick={onClick}
      shortcut={shortcut}
      size="md"
    />
  );
};

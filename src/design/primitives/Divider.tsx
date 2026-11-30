import React from 'react';

export interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: 'horizontal' | 'vertical';
}

export const Divider: React.FC<DividerProps> = ({ orientation = 'horizontal', className = '', ...props }) => {
  if (orientation === 'vertical') {
    return (
      <div
        className={`w-px self-stretch bg-[var(--border-default)] my-1 ${className}`}
        role="separator"
        aria-orientation="vertical"
        {...props}
      />
    );
  }

  return (
    <hr
      className={`h-px w-full bg-[var(--border-default)] border-0 my-2 ${className}`}
      {...props}
    />
  );
};

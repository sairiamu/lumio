import React from 'react';

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const ScrollArea: React.FC<ScrollAreaProps> = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`overflow-auto custom-scrollbar ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

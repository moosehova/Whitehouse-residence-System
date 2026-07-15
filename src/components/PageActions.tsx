import React from 'react';

interface PageActionsProps {
  children: React.ReactNode;
}

export function PageActions({ children }: PageActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 shrink-0">
      {children}
    </div>
  );
}

import React from 'react';
import { cn } from '../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div className={cn("bg-white rounded-xl border border-slate-200 p-5 shadow-sm overflow-hidden", className)} {...props}>
      {children}
    </div>
  );
}

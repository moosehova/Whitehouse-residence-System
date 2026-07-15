import React from 'react';
import { useERP } from '../context/ERPContext';

export interface PageHeaderProps {
  category?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ category, title, description, actions }: PageHeaderProps) {
  const { currentProperty } = useERP();
  
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 shrink-0 ">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
            {currentProperty}
          </span>
          {category && (
            <>
              <span className="text-slate-300">/</span>
              <span className="text-xs font-semibold text-slate-500">{category}</span>
            </>
          )}
        </div>
        <h1 className="text-[32px] font-bold text-slate-900 tracking-tight">{title}</h1>
        {description && <p className="text-sm text-slate-500 font-medium mt-1">{description}</p>}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

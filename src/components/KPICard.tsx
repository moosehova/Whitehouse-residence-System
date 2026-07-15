import React from 'react';
import { cn } from '../lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  trend?: {
    value: string | number;
    isPositive: boolean;
  };
  icon: React.ComponentType<any>;
  color?: 'blue' | 'emerald' | 'rose' | 'amber' | 'indigo' | 'purple' | 'cyan' | 'slate' | 'orange';
}

export function KPICard({ title, value, trend, icon: Icon, color = 'blue' }: KPICardProps) {
  const colorClasses = {
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    rose: 'text-rose-600 bg-rose-50 border-rose-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100',
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    purple: 'text-purple-600 bg-purple-50 border-purple-100',
    cyan: 'text-cyan-600 bg-cyan-50 border-cyan-100',
    slate: 'text-slate-600 bg-slate-50 border-slate-100',
    orange: 'text-orange-600 bg-orange-50 border-orange-100',
  };

  return (
    <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between group hover:border-slate-300 transition-all min-h-[160px]">
      <div className="flex-1 pr-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-4">
          {title}
        </span>
        <div className="flex flex-col gap-3">
          <span className="text-4xl font-black text-slate-900 tracking-tight break-words leading-none">{value}</span>
          {trend && (
            <span className={cn(
              "text-sm font-semibold flex items-center gap-1.5",
              trend.isPositive ? "text-emerald-600" : "text-rose-600"
            )}>
              {trend.value}
            </span>
          )}
        </div>
      </div>
      <div className={cn("p-4 rounded-xl shrink-0", colorClasses[color])}>
        <Icon size={28} className="shrink-0" />
      </div>
    </div>
  );
}

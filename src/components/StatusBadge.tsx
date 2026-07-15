import React from 'react';
import { cn } from '../lib/utils';

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const s = status.toLowerCase();
  
  const badgeStyles: Record<string, string> = {
    // Reservations / Bookings / Statuses
    'confirmed': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'pending': 'bg-amber-50 text-amber-700 border-amber-100',
    'pending-payment': 'bg-yellow-50 text-yellow-700 border-yellow-100',
    'vip': 'bg-indigo-50 text-indigo-700 border-indigo-100',
    'checked-in': 'bg-blue-50 text-blue-700 border-blue-100',
    'checked-out': 'bg-slate-50 text-slate-600 border-slate-100',
    'cancelled': 'bg-rose-50 text-rose-700 border-rose-100',
    'no-show': 'bg-slate-50 text-slate-500 border-slate-100',
    
    // Rooms / Housekeeping
    'available': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'occupied': 'bg-indigo-50 text-indigo-700 border-indigo-100',
    'dirty': 'bg-rose-50 text-rose-700 border-rose-100',
    'cleaning': 'bg-amber-50 text-amber-700 border-amber-100',
    'inspected': 'bg-cyan-50 text-cyan-700 border-cyan-100',
    'ready': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    
    // Finance / Ledger
    'income': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'expense': 'bg-rose-50 text-rose-700 border-rose-100',
    
    // Operations & Maintenance
    'in-progress': 'bg-amber-50 text-amber-700 border-amber-100',
    'completed': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'resolved': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    
    // Priorities
    'high': 'bg-rose-50 text-rose-700 border-rose-100',
    'medium': 'bg-amber-50 text-amber-700 border-amber-100',
    'low': 'bg-slate-50 text-slate-600 border-slate-100',
    
    // Food & Beverage POS
    'open tab': 'bg-amber-50 text-amber-700 border-amber-100',
    'paid': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'charged to room': 'bg-indigo-50 text-indigo-700 border-indigo-100',
    
    // Laundry / Lost & Found / Custody
    'washing': 'bg-blue-50 text-blue-700 border-blue-100',
    'pressing': 'bg-indigo-50 text-indigo-700 border-indigo-100',
    'sorting': 'bg-amber-50 text-amber-700 border-amber-100',
    'in vault': 'bg-blue-50 text-blue-700 border-blue-100',
    'claimed': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'awaiting claim': 'bg-amber-50 text-amber-700 border-amber-100',
    'pass ✓': 'bg-emerald-50 text-emerald-700 border-emerald-100',
  };

  const styleClass = badgeStyles[s] || 'bg-slate-50 text-slate-600 border-slate-100';

  return (
    <span className={cn("px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wide inline-flex items-center border shrink-0", styleClass)}>
      {status}
    </span>
  );
}

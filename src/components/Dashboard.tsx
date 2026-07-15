import React, { useState } from 'react';
import { 
  Users, 
  BedDouble, 
  DoorOpen,
  ArrowRightLeft,
  CalendarCheck,
  Moon,
  TrendingUp,
  CreditCard,
  UtensilsCrossed,
  Activity,
  Plus,
  ArrowRight,
  RefreshCw,
  LogOut,
  AlertCircle
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { cn } from '../lib/utils';

export function Dashboard() {
  const { 
    rooms, 
    reservations, 
    inventory, 
    financeTransactions, 
    runNightAudit, 
    businessDate, 
    nightAuditHistory,
    currentProperty,
    todayRevenue,
    occupancyRate,
    dirtyRooms,
    availableRooms: availableCount,
    guestCount,
    outstandingBalance
  } = useERP();
  
  const [isAuditing, setIsAuditing] = useState(false);

  // Stats calculation

  
  const occupancyPercent = occupancyRate.toString();
  
  const vipGuests = reservations.filter(r => (r.status === 'checked-in' || r.status === 'vip') && r.isReturning).length;
  const expectedArrivals = reservations.filter(r => r.checkInDate === businessDate && r.status === 'confirmed').length;

  


  const restaurantSales = financeTransactions
    .filter(t => t.type === 'income' && t.timestamp.startsWith(businessDate) && (t.category === 'Food & Beverage' || t.description.toLowerCase().includes('pos')))
    .reduce((sum, t) => sum + t.amount, 0);


   
  // financeTransactions



  const isNightAuditRun = false; // Mock 

  const handleAuditClick = async () => {
    setIsAuditing(true);
    await runNightAudit();
    setIsAuditing(false);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-6 md:px-8 lg:px-12 py-10 md:py-12 space-y-12">
        
        {/* Command Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200/80">
          <div>
            <span className="text-sm font-bold text-slate-500 tracking-widest uppercase mb-2 block">Good Morning</span>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">{currentProperty}</h1>
          </div>
          <div className="flex items-center gap-4 bg-white px-5 py-3 rounded-xl border border-slate-200/80 shadow-sm">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Business Date</span>
              <span className="block text-base font-black text-slate-900">{businessDate}</span>
            </div>
          </div>
        </div>

        {/* Primary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          
          <div className="space-y-5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200/80 pb-3">Operations</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-slate-600">Occupancy</span>
                <span className="text-3xl font-black text-slate-900">{occupancyRate}%</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-slate-600">Available Rooms</span>
                <span className="text-2xl font-bold text-emerald-600">{availableCount}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-slate-600">Expected Arrivals</span>
                <span className="text-2xl font-bold text-indigo-600">{expectedArrivals}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-slate-600">VIP Guests</span>
                <span className="text-2xl font-bold text-amber-500">{vipGuests}</span>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200/80 pb-3">Financials (Today)</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-slate-600">Total Revenue</span>
                <span className="text-3xl font-black text-slate-900 font-mono tracking-tight">K{todayRevenue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-slate-600">Restaurant</span>
                <span className="text-2xl font-bold text-slate-700 font-mono">K{restaurantSales.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-slate-600">Outstanding</span>
                <span className="text-2xl font-bold text-rose-600 font-mono">K{outstandingBalance.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-600">Night Audit</span>
                <span className={cn(
                  "text-xs font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider",
                  isNightAuditRun ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                )}>
                  {isNightAuditRun ? 'Completed' : 'Pending'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200/80 pb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <button  className="flex items-center gap-3 p-4 bg-white border border-slate-200/80 hover:border-indigo-300 hover:shadow-sm rounded-xl text-left transition-all group">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-100 transition-colors"><Plus className="w-5 h-5" /></div>
                <span className="text-sm font-bold text-slate-700">New Reservation</span>
              </button>
              <button  className="flex items-center gap-3 p-4 bg-white border border-slate-200/80 hover:border-emerald-300 hover:shadow-sm rounded-xl text-left transition-all group">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-100 transition-colors"><DoorOpen className="w-5 h-5" /></div>
                <span className="text-sm font-bold text-slate-700">Walk-In</span>
              </button>
              <button  className="flex items-center gap-3 p-4 bg-white border border-slate-200/80 hover:border-blue-300 hover:shadow-sm rounded-xl text-left transition-all group">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors"><LogOut className="w-5 h-5" /></div>
                <span className="text-sm font-bold text-slate-700">Check-Out</span>
              </button>
              <button  className="flex items-center gap-3 p-4 bg-white border border-slate-200/80 hover:border-amber-300 hover:shadow-sm rounded-xl text-left transition-all group">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-100 transition-colors"><CreditCard className="w-5 h-5" /></div>
                <span className="text-sm font-bold text-slate-700">Post Charge</span>
              </button>
              <button 
                onClick={handleAuditClick}
                disabled={isAuditing || isNightAuditRun}
                className={cn(
                  "flex items-center gap-3 p-4 border rounded-xl text-left transition-all group sm:col-span-2",
                  isNightAuditRun 
                    ? "bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed" 
                    : "bg-slate-900 border-slate-900 hover:bg-slate-800 text-white shadow-md"
                )}
              >
                <div className="p-2 bg-white/10 rounded-lg">
                  {isAuditing ? <RefreshCw className="w-5 h-5 animate-spin text-white" /> : <Moon className="w-5 h-5 text-white" />}
                </div>
                <span className="text-sm font-bold">{isAuditing ? 'Processing Night Audit...' : 'Run Night Audit'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Live Activity Feed */}
        <div className="space-y-5 pt-4">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-4 h-4" /> Live Activity Feed
            </h3>
            <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-wider flex items-center gap-1.5 transition-colors">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="bg-white border border-slate-200/80 rounded-xl shadow-sm divide-y divide-slate-100">
            {financeTransactions.slice(-5).reverse().map((txn, i) => (
              <div key={i} className="flex items-center gap-5 p-5 hover:bg-slate-50/50 transition-colors">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  txn.type === 'income' ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
                )}>
                  {txn.type === 'income' ? <Plus className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base font-semibold text-slate-900 truncate">{txn.description}</p>
                  <p className="text-xs font-medium text-slate-500 mt-1">{new Date(txn.timestamp).toLocaleTimeString()}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className={cn(
                    "text-lg font-black font-mono tracking-tight",
                    txn.type === 'income' ? "text-emerald-600" : "text-slate-900"
                  )}>
                    {txn.type === 'income' ? '+' : '-'}K{txn.amount.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
            {financeTransactions.length === 0 && (
              <div className="p-10 text-center text-slate-500 text-sm font-medium">
                No activity recorded today.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

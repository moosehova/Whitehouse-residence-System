import React, { useState, useMemo } from 'react';
import { 
  Search, Plus, CheckCircle, Clock, Calendar, BedDouble, 
  CreditCard, FileText, ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useERP, EnterpriseReservation, PaymentStatus } from '../context/ERPContext';
import { PageHeader } from './PageHeader';

export function FrontOffice() {
  const { 
    reservations, 
    updateReservationStatus, 
    rooms, 
    addNotification 
  } = useERP();

  const [activeFolioId, setActiveFolioId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReservations = useMemo(() => {
    return reservations.filter(r => 
      r.guestName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.roomNumber.includes(searchQuery)
    );
  }, [reservations, searchQuery]);

  const activeFolio = reservations.find(r => r.id === activeFolioId);

  const handleAction = (resId: string, action: 'check-in' | 'check-out' | 'payment') => {
    if (action === 'check-in') {
      updateReservationStatus(resId, 'checked-in');
      addNotification(`Checked in reservation ${resId}`);
    } else if (action === 'check-out') {
      updateReservationStatus(resId, 'checked-out');
      addNotification(`Checked out reservation ${resId}`);
    } else if (action === 'payment') {
      addNotification(`Payment processed for ${resId}`);
    }
  };

  return (
    <div className="flex-1 p-4 lg:p-8 space-y-6 bg-slate-50 overflow-y-auto flex flex-col h-full min-h-0 select-none font-sans">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-6 shrink-0">
        <PageHeader 
          category="Front Desk Operations" 
          title="Guest Folios & Reception" 
          description="Manage reservations, check-ins, guest charges, and check-outs seamlessly."
        />
        <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[13px] font-bold tracking-widest uppercase transition-colors flex items-center gap-2 shadow-md cursor-pointer">
          <Plus size={14} /> New Walk-In
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-0">
        {/* Left Pane - Folio List */}
        <div className="lg:col-span-4 flex flex-col gap-4 min-h-0">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
              <input 
                type="text" 
                placeholder="Search guest name, room, or folio..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm bg-slate-50 pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-2">
            {filteredReservations.map(res => (
              <button 
                key={res.id}
                onClick={() => setActiveFolioId(res.id)}
                className={cn(
                  "w-full text-left p-4 rounded-xl border transition-all flex flex-col gap-2 cursor-pointer",
                  activeFolioId === res.id 
                    ? "bg-blue-50 border-blue-200 shadow-sm" 
                    : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                )}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{res.guestName}</p>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">#{res.id}</p>
                  </div>
                  <span className={cn(
                    "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                    res.status === 'checked-in' ? "bg-blue-100 text-blue-700" :
                    res.status === 'confirmed' ? "bg-emerald-100 text-emerald-700" :
                    res.status === 'checked-out' ? "bg-slate-100 text-slate-600" :
                    "bg-orange-100 text-orange-700"
                  )}>
                    {res.status}
                  </span>
                </div>
                
                <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                  <span className="flex items-center gap-1 font-medium"><BedDouble size={12}/> Room {res.roomNumber}</span>
                  <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(res.checkInDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Pane - Folio Details */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden min-h-0">
          {activeFolio ? (
            <motion.div key={activeFolio.id} initial={{opacity:0}} animate={{opacity:1}} className="flex flex-col h-full">
              {/* Folio Header */}
              <div className="p-6 bg-slate-900 text-white shrink-0">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-black">{activeFolio.guestName}</h2>
                    <p className="text-slate-400 font-medium text-sm mt-1">Folio {activeFolio.id} • Assigned Room {activeFolio.roomNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Outstanding Balance</p>
                    <p className={cn(
                      "text-2xl font-black font-mono",
                      activeFolio.balanceOutstanding > 0 ? "text-rose-400" : "text-emerald-400"
                    )}>
                      K{activeFolio.balanceOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="bg-slate-50 border-b border-slate-200 p-4 flex gap-3 shrink-0">
                {activeFolio.status === 'confirmed' && (
                  <button onClick={() => handleAction(activeFolio.id, 'check-in')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-emerald-700">
                    <CheckCircle size={14}/> Check In
                  </button>
                )}
                {activeFolio.status === 'checked-in' && (
                  <button onClick={() => handleAction(activeFolio.id, 'check-out')} className="px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-rose-700">
                    <CheckCircle size={14}/> Check Out
                  </button>
                )}
                <button onClick={() => handleAction(activeFolio.id, 'payment')} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-indigo-700">
                  <CreditCard size={14}/> Post Payment
                </button>
              </div>

              {/* Charges/Folio Ledger */}
              <div className="flex-1 overflow-y-auto p-6 bg-white">
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest mb-4">Folio Ledger</h3>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                      <tr>
                        <th className="p-3">Date</th>
                        <th className="p-3">Code</th>
                        <th className="p-3">Description</th>
                        <th className="p-3 text-right">Debit</th>
                        <th className="p-3 text-right">Credit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="p-3">15 Jul 2026</td>
                        <td className="p-3 font-mono">RM-CHG</td>
                        <td className="p-3 font-medium">Room Charge (Rack Rate)</td>
                        <td className="p-3 text-right text-slate-900 font-mono">K{activeFolio.totalAmount.toLocaleString()}</td>
                        <td className="p-3 text-right text-slate-400 font-mono">-</td>
                      </tr>
                      {activeFolio.balanceOutstanding < activeFolio.totalAmount && (
                        <tr>
                          <td className="p-3">15 Jul 2026</td>
                          <td className="p-3 font-mono">PMT-CC</td>
                          <td className="p-3 font-medium text-emerald-600">Credit Card Payment</td>
                          <td className="p-3 text-right text-slate-400 font-mono">-</td>
                          <td className="p-3 text-right text-emerald-600 font-mono font-bold">K{(activeFolio.totalAmount - activeFolio.balanceOutstanding).toLocaleString()}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12 text-slate-400 italic">
              <BedDouble size={48} className="mb-4 opacity-20 text-slate-900" />
              <p className="text-[12px] uppercase font-bold tracking-widest text-slate-500">Select a guest folio to manage</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

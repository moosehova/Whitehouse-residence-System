import React, { useState } from 'react';
import { 
  BedDouble, Search, Activity, Droplets, CheckCircle, AlertTriangle, 
  Settings, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useERP } from '../context/ERPContext';
import { cn } from '../lib/utils';
import { PageHeader } from './PageHeader';
import { KPICard } from './KPICard';

export function Rooms() {
  const { rooms, addNotification } = useERP();
  
  // Search filter for room list
  const [roomFilter, setRoomFilter] = useState('');
  
  // Update status
  const updateRoomStatus = (number: string, newStatus: string) => {
    // Assuming ERP context handles real updating, here we just show a notification
    addNotification(`Room ${number} status updated to ${newStatus.toUpperCase()}`);
  };

  const filteredRooms = rooms.filter(r => r.number.includes(roomFilter) || r.type.toLowerCase().includes(roomFilter.toLowerCase()));

  // Summaries
  const dirtyCount = rooms.filter(r => r.housekeepingStatus === 'dirty').length;
  const readyCount = rooms.filter(r => r.housekeepingStatus === 'ready').length;
  const cleaningCount = rooms.filter(r => r.housekeepingStatus === 'cleaning').length;
  const oooCount = rooms.filter(r => r.status === 'maintenance').length;

  return (
    <div className="flex-1 p-4 lg:p-8 space-y-6 bg-slate-50 overflow-y-auto lg:overflow-hidden flex flex-col h-full min-h-0 select-none font-sans">
      
      {/* Page Header */}
      

      {/* Unified Key Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 shrink-0">
        <KPICard title="READY" value={readyCount} icon={CheckCircle} color="emerald" />
        <KPICard title="DIRTY" value={dirtyCount} icon={Droplets} color="orange" />
        <KPICard title="CLEANING" value={cleaningCount} icon={Activity} color="blue" />
        <KPICard title="OUT OF ORDER" value={oooCount} icon={AlertTriangle} color="rose" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex justify-between items-center shrink-0">
        <span className="text-[13px] font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest">
          <BedDouble size={16} className="text-blue-600" /> Suite Matrix
        </span>
        <div className="relative w-64">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
          <input 
            type="text" 
            placeholder="Search suites..." 
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
            className="w-full text-sm bg-slate-50 pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 pr-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          <AnimatePresence>
            {filteredRooms.map(room => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={room.number} 
                className={cn(
                  "bg-white rounded-xl border p-4 shadow-sm flex flex-col justify-between h-40 hover:shadow-md transition-all group",
                  room.status === 'maintenance' ? "border-t-4 border-t-rose-500 border-rose-100 bg-rose-50/10" :
                  room.housekeepingStatus === 'dirty' ? "border-t-4 border-t-orange-400 border-slate-200" :
                  room.housekeepingStatus === 'cleaning' ? "border-t-4 border-t-blue-400 border-slate-200" :
                  "border-t-4 border-t-emerald-500 border-slate-200"
                )}
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[15px] font-black text-slate-900 font-mono">Suite {room.number}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1 block truncate">
                    {room.type}
                  </span>
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-500">
                    <span>Status:</span>
                    <span className={cn(
                      "px-1.5 py-0.5 rounded",
                      room.housekeepingStatus === 'ready' ? "text-emerald-700 bg-emerald-100" :
                      room.housekeepingStatus === 'dirty' ? "text-orange-700 bg-orange-100" :
                      room.housekeepingStatus === 'cleaning' ? "text-blue-700 bg-blue-100" :
                      "text-slate-700 bg-slate-100"
                    )}>{room.housekeepingStatus}</span>
                  </div>
                  
                  {/* Quick Actions overlay on hover */}
                  <div className="pt-2 grid grid-cols-3 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => updateRoomStatus(room.number, 'dirty')}
                      title="Set Dirty"
                      className="p-1.5 rounded bg-orange-50 text-orange-600 hover:bg-orange-100 flex justify-center"
                    ><Droplets size={14}/></button>
                    <button 
                      onClick={() => updateRoomStatus(room.number, 'cleaning')}
                      title="Set Cleaning"
                      className="p-1.5 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 flex justify-center"
                    ><Activity size={14}/></button>
                    <button 
                      onClick={() => updateRoomStatus(room.number, 'ready')}
                      title="Set Ready"
                      className="p-1.5 rounded bg-emerald-50 text-emerald-600 hover:bg-emerald-100 flex justify-center"
                    ><Check size={14}/></button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

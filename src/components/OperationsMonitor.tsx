import React, { useEffect, useState } from 'react';
import { useERP } from '../context/ERPContext';
import { ConnectionManager, SystemHealth } from '../services/ConnectionManager';
import { ErrorService, AppError } from '../services/ErrorService';
import { Activity, Wifi, Database, Server, RefreshCw, AlertCircle, ShieldCheck, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { PageHeader } from './PageHeader';

export function OperationsMonitor() {
  const [health, setHealth] = useState<SystemHealth>(ConnectionManager.getHealth());
  const [errors, setErrors] = useState<AppError[]>(ErrorService.getRecentErrors());

  useEffect(() => {
    const unsubHealth = ConnectionManager.subscribe(setHealth);
    const unsubErrors = ErrorService.subscribe(setErrors);
    return () => {
      unsubHealth();
      unsubErrors();
    };
  }, []);

  const StatusIcon = ({ status }: { status: string }) => {
    switch(status) {
      case 'online': return <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />;
      case 'degraded': return <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]" />;
      case 'offline': return <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]" />;
      default: return <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />;
    }
  };

  const ServiceCard = ({ name, status, icon: Icon, detail }: { name: string, status: string, icon: any, detail?: string }) => (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
      <div className={cn(
        "p-3 rounded-xl",
        status === 'online' ? "bg-emerald-50 text-emerald-600" :
        status === 'degraded' ? "bg-amber-50 text-amber-600" :
        "bg-red-50 text-red-600"
      )}>
        <Icon size={20} />
      </div>
      <div className="flex-1">
        <div className="flex justify-between items-center mb-1">
          <h4 className="font-bold text-slate-800 text-sm">{name}</h4>
          <StatusIcon status={status} />
        </div>
        <p className="text-xs text-slate-500 font-medium capitalize">{status}</p>
        {detail && <p className="text-xs text-slate-400 mt-1">{detail}</p>}
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-slate-50 relative">
      <PageHeader
        title="Operations Monitor"
        description="Real-time system health and connectivity status"
      />

      <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-8">
        <div>
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Activity size={16} /> Connection Health
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <ServiceCard name="Internet Connection" status={health.internet} icon={Wifi} />
            <ServiceCard name="Firestore DB (Real-time)" status={health.firestore} icon={Database} detail="Syncing state" />
            <ServiceCard name="Express API Backend" status={health.api} icon={Server} detail="REST services" />
            <ServiceCard name="Background Sync" status={health.lastSync ? 'online' : 'offline'} icon={RefreshCw} detail={health.lastSync ? `Last: ${new Date(health.lastSync).toLocaleTimeString()}` : 'Waiting...'} />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-end mb-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <AlertCircle size={16} /> System Logs & Errors
            </h3>
            <button onClick={() => ErrorService.clear()} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">Clear Logs</button>
          </div>
          
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
            {errors.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center text-slate-400">
                <ShieldCheck size={48} className="text-emerald-400 mb-3" />
                <p className="font-medium text-slate-600">All systems operating normally</p>
                <p className="text-sm">No errors in the current session</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                <AnimatePresence>
                  {errors.map(err => (
                    <motion.div 
                      key={err.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className={cn(
                        "p-4 flex gap-4 text-sm",
                        err.severity === 'critical' ? "bg-red-50/50" :
                        err.severity === 'high' ? "bg-amber-50/30" : ""
                      )}
                    >
                      <div className={cn(
                        "mt-0.5",
                        err.severity === 'critical' ? "text-red-500" :
                        err.severity === 'high' ? "text-amber-500" :
                        "text-slate-400"
                      )}>
                        <AlertCircle size={16} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-slate-700 capitalize">{err.category}</span>
                          <span className="text-xs text-slate-400 font-mono">{new Date(err.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-slate-600">{err.message}</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

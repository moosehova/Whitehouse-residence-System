import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageHeader } from './PageHeader';
import { FrontOffice } from './FrontOffice';
import { Rooms } from './Rooms';

// Operations Monitor and others can also be here if needed.

export function Operations() {
  const [activeTab, setActiveTab] = useState('reception');

  const tabs = [
    { id: 'reception', label: 'Reception & Folios' },
    { id: 'housekeeping', label: 'Housekeeping & Rooms' }
  ];

  return (
    <div className="flex-1 p-4 lg:p-8 space-y-6 bg-slate-50 flex flex-col h-full min-h-0 font-sans">
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-slate-200 pb-4">
        <div className="flex-1">
          <PageHeader title="Operations Centre" description="Manage front desk, reservations, and housekeeping." />
        </div>
        <div className="flex bg-slate-200/50 p-1 rounded-xl">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                activeTab === tab.id 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'reception' && (
            <motion.div key="reception" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-y-auto">
              <FrontOffice />
            </motion.div>
          )}
          {activeTab === 'housekeeping' && (
            <motion.div key="housekeeping" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-y-auto">
              <Rooms />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

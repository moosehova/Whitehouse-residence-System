import React from 'react';
import { Card } from '../Card';
import { FileSpreadsheet, Download, Printer } from 'lucide-react';

export function Reports({ selectedReport, setSelectedReport }: any) {
  const reportsList = [
    { id: 'pl', name: 'Profit & Loss Statement' },
    { id: 'balance', name: 'Balance Sheet' },
    { id: 'cashflow', name: 'Cash Flow Statement' },
    { id: 'trial', name: 'Trial Balance' },
    { id: 'aging', name: 'Accounts Receivable Aging' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-2">
          <Card className="p-4">
            <h4 className="font-semibold text-slate-800 text-sm mb-4 uppercase tracking-wider">Financial Reports</h4>
            <div className="space-y-1">
              {reportsList.map(r => (
                <button
                  key={r.id}
                  onClick={() => setSelectedReport(r.id)}
                  className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all ${
                    selectedReport === r.id ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Card>
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
                {reportsList.find(r => r.id === selectedReport)?.name}
              </h3>
              <div className="flex gap-2">
                <button className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all">
                  <Download className="w-4 h-4" /> Export
                </button>
                <button className="flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition-all">
                  <Printer className="w-4 h-4" /> Print
                </button>
              </div>
            </div>

            <div className="bg-slate-50 p-12 rounded-xl border border-slate-200/60 flex items-center justify-center min-h-[400px]">
              <div className="text-center text-slate-400">
                <FileSpreadsheet className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p>Report generation engine active.</p>
                <p className="text-sm mt-1">Select parameters to view {reportsList.find(r => r.id === selectedReport)?.name}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

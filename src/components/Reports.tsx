import React, { useState } from 'react';
import { 
  FileText, Calendar, Download, Printer, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PageHeader } from './PageHeader';
import { useERP } from '../context/ERPContext';

export function Reports() {
  const { addNotification } = useERP();
  const [reportType, setReportType] = useState('Daily Revenue Summary');
  const [dateRange, setDateRange] = useState('Today');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);

  const handleGenerate = () => {
    setIsGenerating(true);
    setGeneratedReport(null);
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedReport(reportType);
      addNotification(`${reportType} generated successfully.`);
    }, 1500);
  };

  const handleExport = (format: 'PDF' | 'Excel') => {
    addNotification(`Exporting ${generatedReport} as ${format}...`);
  };

  const reportOptions = [
    'Daily Revenue Summary',
    'Night Audit & Handover',
    'ZRA Statutory Tax Report',
    'Occupancy & RevPAR Trends',
    'Staff Payroll Reconciliation',
    'Inventory Stock Valuation',
    'Front Office Folio Balances'
  ];

  return (
    <div className="flex-1 p-4 lg:p-8 space-y-6 bg-slate-50 flex flex-col h-full min-h-0 font-sans">
      <PageHeader 
        category="Intelligence" 
        title="Report Generator" 
        description="Unified hub for all financial, operational, and statutory reports."
      />

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm shrink-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Select Report</label>
            <select 
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full text-sm bg-slate-50 p-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors font-semibold text-slate-700"
            >
              {reportOptions.map(opt => <option key={opt}>{opt}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Select Date Range</label>
            <select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full text-sm bg-slate-50 p-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors font-semibold text-slate-700"
            >
              <option>Today</option>
              <option>Yesterday</option>
              <option>This Week</option>
              <option>This Month</option>
              <option>Custom Range...</option>
            </select>
          </div>

          <div className="flex items-end">
            <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold tracking-widest uppercase transition-all shadow-md flex justify-center items-center gap-2 disabled:bg-indigo-400"
            >
              {isGenerating ? (
                <span className="animate-pulse flex items-center gap-2">Generating...</span>
              ) : (
                <><FileText size={16} /> Generate Report</>
              )}
            </button>
          </div>

        </div>
      </div>

      <div className="flex-1 bg-slate-200/50 rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-center items-center relative">
        <AnimatePresence mode="wait">
          {!generatedReport ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-center text-slate-400 space-y-3"
            >
              <FileText size={48} className="mx-auto opacity-20" />
              <p className="text-xs font-semibold uppercase tracking-wider">Select parameters to generate report</p>
            </motion.div>
          ) : (
            <motion.div 
              key="report"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-4 bg-white shadow-sm border border-slate-200 rounded-xl flex flex-col overflow-hidden"
            >
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                  <CheckCircle size={20} className="text-emerald-500" />
                  <div>
                    <h3 className="font-bold text-slate-800">{generatedReport}</h3>
                    <p className="text-xs text-slate-500 font-mono">Range: {dateRange}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleExport('PDF')} className="px-4 py-2 bg-slate-800 text-white rounded text-xs font-bold uppercase tracking-wider hover:bg-slate-700 transition-colors flex items-center gap-2">
                    <Download size={14}/> PDF
                  </button>
                  <button onClick={() => handleExport('Excel')} className="px-4 py-2 bg-emerald-600 text-white rounded text-xs font-bold uppercase tracking-wider hover:bg-emerald-700 transition-colors flex items-center gap-2">
                    <Download size={14}/> Excel
                  </button>
                  <button onClick={() => window.print()} className="px-4 py-2 border border-slate-300 text-slate-700 bg-white rounded text-xs font-bold uppercase tracking-wider hover:bg-slate-50 transition-colors flex items-center gap-2">
                    <Printer size={14}/> Print
                  </button>
                </div>
              </div>

              <div className="flex-1 p-12 overflow-y-auto flex justify-center bg-slate-100">
                <div className="bg-white p-10 w-full max-w-3xl shadow border border-slate-200 h-[800px]">
                  <h1 className="text-2xl font-black text-slate-900 uppercase">{generatedReport}</h1>
                  <p className="text-sm text-slate-500 mt-1">Generated: {new Date().toLocaleString()}</p>
                  
                  <div className="mt-8 border-t-2 border-slate-900 pt-8">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-slate-500 font-bold">
                        <tr>
                          <th className="py-2">Description</th>
                          <th className="py-2 text-right">Amount / Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        <tr>
                          <td className="py-4">Sample Data Row 1</td>
                          <td className="py-4 text-right font-mono text-slate-900">K1,450.00</td>
                        </tr>
                        <tr>
                          <td className="py-4">Sample Data Row 2</td>
                          <td className="py-4 text-right font-mono text-slate-900">K2,100.00</td>
                        </tr>
                        <tr>
                          <td className="py-4">Sample Data Row 3</td>
                          <td className="py-4 text-right font-mono text-slate-900">K800.00</td>
                        </tr>
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-slate-900 font-black text-lg">
                          <td className="py-4">Total</td>
                          <td className="py-4 text-right font-mono text-indigo-600">K4,350.00</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useERP } from '../../context/ERPContext';
import { Card } from '../Card';
import { KPICard } from '../KPICard';
import { StatusBadge } from '../StatusBadge';
import { cn } from '../../lib/utils';
import { 
  Wallet, Banknote, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight,
  RefreshCw, Clock, DollarSign, Plus, Landmark, Coins, ShieldCheck,
  Building, Scale, Calendar, ChevronRight, Eye, CheckSquare, Printer,
  Download, User, FileText, Activity, FileSpreadsheet, Percent, Receipt,
  QrCode, Search, AlertCircle, CheckCircle2, Settings, CreditCard, Info,
  Lock, ArrowRight, UserCheck, UtensilsCrossed, Hotel
} from 'lucide-react';
import {
  initialLedgerAccounts,
  initialAutoPostings,
  initialInvoices,
  initialReconciliationItems,
  LedgerAccount,
  AutoPosting,
  SmartInvoice,
  ReconciliationItem
} from '../financeData';
import { 
  defaultExtendedProfiles, 
  calculateZambianPayroll, 
  ExtendedProfile 
} from '../HR/hrUtils';

export function FinanceDashboard(props: any) {
  const { setActiveTab, accounts, reconciliationItems, businessDate, ...rest } = props;
  Object.assign(globalThis, rest); 

  const cashReconciled = accounts?.find((a: any) => a.id === '1030')?.balance || 0;
  const bankReconciled = accounts?.find((a: any) => a.id === '1010')?.balance || 0;
  const vatCollectedMTD = accounts?.find((a: any) => a.id === '2100')?.balance || 0;

  return (
    <div id="finance-dashboard-view" className="space-y-8 animate-fadeIn h-full overflow-y-auto lg:overflow-hidden pr-2">
              {/* Executive Summary */}
              {/* Executive Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 shrink-0">
                <KPICard title="CASH (SAFE)" value={`K${cashReconciled.toLocaleString()}`} icon={Wallet} color="emerald" />
                <KPICard title="BANK (ZANACO)" value={`K${bankReconciled.toLocaleString()}`} icon={Landmark} color="blue" />
                <KPICard title="VAT ACCRUED" value={`K${vatCollectedMTD.toLocaleString()}`} icon={Percent} color="rose" />
                <KPICard title="OUTSTANDING" value="K6,750" icon={Clock} color="amber" />
              </div>

              {/* Bento Row: Today's Revenue & Revenue Departments */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Today's Revenue Channels */}
                <Card className="lg:col-span-2">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                    <div>
                      <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <Wallet className="w-5 h-5 text-emerald-600" />
                        Today's Treasury Receipts Breakdown
                      </h3>
                      <p className="text-xs text-slate-500">Sales collections by payment channel for ZRA audit reconciliation</p>
                    </div>
                    <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 border border-emerald-100">
                      Active Day: {businessDate}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/50">
                      <span className="text-xs text-slate-500 font-medium block mb-1">CASH TILL</span>
                      <span className="text-2xl font-bold text-slate-800">K18,500</span>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: '35%' }}></div>
                      </div>
                    </div>
                    <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/50">
                      <span className="text-xs text-slate-500 font-medium block mb-1">VISA CARD POS</span>
                      <span className="text-2xl font-bold text-slate-800">K24,300</span>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: '46%' }}></div>
                      </div>
                    </div>
                    <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/50">
                      <span className="text-xs text-slate-500 font-medium block mb-1">MOBILE MONEY</span>
                      <span className="text-2xl font-bold text-slate-800">K7,800</span>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: '15%' }}></div>
                      </div>
                    </div>
                    <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/50">
                      <span className="text-xs text-slate-500 font-medium block mb-1">BANK TRANSFERS</span>
                      <span className="text-2xl font-bold text-slate-800">K4,500</span>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-blue-500 h-full rounded-full" style={{ width: '8%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Department Revenues (MTD)</h4>
                    <div className="space-y-2.5">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-600 font-medium">Occupancy & Lodging</span>
                          <span className="text-slate-800 font-semibold">K45,300 <span className="text-xs text-slate-400">(83.5%)</span></span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-600 h-full rounded-full" style={{ width: '83.5%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-600 font-medium">Restaurant POS Receipts</span>
                          <span className="text-slate-800 font-semibold">K8,950 <span className="text-xs text-slate-400">(16.5%)</span></span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-amber-500 h-full rounded-full" style={{ width: '16.5%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Smart Invoice Status Summary */}
                <Card>
                  <h3 className="font-semibold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                    <Receipt className="w-5 h-5 text-indigo-600" />
                    ZRA Smart Invoice Gateway
                  </h3>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/50">
                        <span className="text-xs text-slate-500 block">Today's Invoices</span>
                        <span className="text-xl font-bold text-slate-800">54</span>
                      </div>
                      <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100">
                        <span className="text-xs text-emerald-700 block">ZRA Submitted</span>
                        <span className="text-xl font-bold text-emerald-800">52</span>
                      </div>
                      <div className="bg-amber-50/50 p-3 rounded-lg border border-amber-100">
                        <span className="text-xs text-amber-700 block">Pending Queue</span>
                        <span className="text-xl font-bold text-amber-800">2</span>
                      </div>
                      <div className="bg-rose-50/50 p-3 rounded-lg border border-rose-100">
                        <span className="text-xs text-rose-700 block">Failed/Flagged</span>
                        <span className="text-xl font-bold text-rose-800">0</span>
                      </div>
                    </div>

                    <div className="bg-indigo-50/80 p-3.5 rounded-lg border border-indigo-100 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-indigo-900 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                          ZRA ESD Server Link
                        </span>
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      </div>
                      <p className="text-xs text-indigo-900/80">
                        Secure connection with ZRA Taxpayer Portal is active. All front office and POS receipts automatically generate digital fiscal signatures.
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab('smartinvoice')}
                      className="w-full flex items-center justify-center gap-2 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-lg transition-all"
                    >
                      Open ZRA Invoicing Console
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              </div>
            </div>
  );
}

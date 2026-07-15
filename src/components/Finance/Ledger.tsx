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

export function Ledger(props: any) {
  const { 
    accounts, glPostings, 
    manualDr, setManualDr, 
    manualCr, setManualCr, 
    manualAmount, setManualAmount, 
    manualDesc, setManualDesc,
    ...rest 
  } = props;
  Object.assign(globalThis, rest);

  const handlePostJournalVoucher = (e: any) => {
    e.preventDefault();
    alert('Journal Voucher Posted!');
  };


  
  return (
    <div id="finance-ledger-view" className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
              {/* General Ledger Chart of Accounts */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3.5 mb-4">
                    <div>
                      <h3 className="font-semibold text-slate-900">Hospitality Chart of Accounts</h3>
                      <p className="text-xs text-slate-500">General ledger accounts tracking trial balances, asset reserves, and statutory collections</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 font-medium text-xs uppercase bg-slate-50/80">
                          <th className="p-3">Code</th>
                          <th className="p-3">Account Name</th>
                          <th className="p-3">Category</th>
                          <th className="p-3 text-right">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        {accounts.map(acc => (
                          <tr key={acc.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-3 font-mono text-slate-500">{acc.id}</td>
                            <td className="p-3">{acc.name}</td>
                            <td className="p-3">
                              <span className={`px-2.5 py-0.5 rounded-full text-xs ${
                                acc.category === 'Revenue' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                acc.category === 'Expense' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                                acc.category === 'Asset' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                acc.category === 'Liability' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                'bg-purple-50 text-purple-700 border border-purple-100'
                              }`}>
                                {acc.category}
                              </span>
                            </td>
                            <td className="p-3 text-right font-mono">K{acc.balance.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                {/* Automatic Postings Stream */}
                <Card>
                  <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                    Automatic Postings Audit Trail
                  </h3>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                    {glPostings.map((post) => (
                      <div key={post.id} className="flex justify-between items-start p-3 bg-slate-50 rounded-lg border border-slate-200/50 hover:border-slate-300 transition-all">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                              {post.id}
                            </span>
                            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {post.timestamp}
                            </span>
                            <span className="text-[10px] text-slate-500 bg-slate-100 px-1 rounded">
                              {post.source}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-800">{post.description}</p>
                          <div className="text-[11px] text-slate-500 font-mono">
                            Dr: <span className="text-slate-700 font-bold">{post.debitAccount}</span> | Cr: <span className="text-slate-700 font-bold">{post.creditAccount}</span>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-800 bg-white px-2 py-1 rounded border shadow-xs">
                          K{post.amount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Double Entry Manual Journal Voucher */}
              <div>
                <Card className="sticky top-6">
                  <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
                    <Scale className="w-5 h-5 text-indigo-600" />
                    General Ledger JV Entry
                  </h3>
                  <form onSubmit={handlePostJournalVoucher} className="space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">DEBIT (DR)</label>
                        <select
                          value={manualDr}
                          onChange={(e) => setManualDr(e.target.value)}
                          className="w-full border border-slate-200 p-2.5 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-slate-50"
                        >
                          {accounts.map(a => (
                            <option key={a.id} value={a.id}>{a.id} - {a.name}</option>
                          ))}
                        </select>
                        {manualDr && (
                          <div className="mt-1 text-[10px] text-slate-400 font-mono">
                            Bal: K{accounts.find(a => a.id === manualDr)?.balance.toLocaleString()}
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">CREDIT (CR)</label>
                        <select
                          value={manualCr}
                          onChange={(e) => setManualCr(e.target.value)}
                          className="w-full border border-slate-200 p-2.5 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-slate-50"
                        >
                          {accounts.map(a => (
                            <option key={a.id} value={a.id}>{a.id} - {a.name}</option>
                          ))}
                        </select>
                        {manualCr && (
                          <div className="mt-1 text-[10px] text-slate-400 font-mono">
                            Bal: K{accounts.find(a => a.id === manualCr)?.balance.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">TRANSACTION VALUE (K)</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={manualAmount}
                        onChange={(e) => setManualAmount(e.target.value)}
                        className="w-full border border-slate-200 p-3 rounded-lg text-lg font-black text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">AUDIT DESCRIPTION</label>
                      <textarea
                        rows={2}
                        placeholder="E.g. petty cash purchase of generator fuel under voucher V-094"
                        value={manualDesc}
                        onChange={(e) => setManualDesc(e.target.value)}
                        className="w-full border border-slate-200 p-2.5 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-slate-50"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md mt-2"
                    >
                      <Plus className="w-4 h-4" />
                      Post Double-Entry Voucher
                    </button>
                  </form>
                </Card>
              </div>
            </div>
  );
}

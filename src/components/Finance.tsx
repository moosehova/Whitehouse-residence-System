import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useERP } from '../context/ERPContext';
import { PageHeader } from './PageHeader';
import { 
  Wallet, Banknote, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight,
  RefreshCw, Clock, DollarSign, Plus, Landmark, Coins, ShieldCheck,
  Building, Scale, Calendar, ChevronRight, Eye, CheckSquare, Printer,
  Download, User, FileText, Activity, FileSpreadsheet, Percent, Receipt,
  QrCode, Search, AlertCircle, CheckCircle2, Settings, CreditCard, Info,
  Lock, ArrowRight, UserCheck, UtensilsCrossed, Hotel, BookOpen, Users
} from 'lucide-react';

import {
  initialLedgerAccounts,
  initialAutoPostings,
  initialInvoices,
  initialReconciliationItems
} from './financeData';

import { defaultExtendedProfiles } from './HR/hrUtils';

import { FinanceDashboard } from './Finance/FinanceDashboard';
import { Ledger } from './Finance/Ledger';
import { GuestFolios } from './Finance/GuestFolios';
import { Payroll } from './Finance/Payroll';
import { Statutory } from './Finance/Statutory';
import { SmartInvoice } from './Finance/SmartInvoice';
import { Banking } from './Finance/Banking';
import { Reports } from './Finance/Reports';

export function Finance() {
  const erp = useERP();
  const { reservations, staff, financeTransactions, addFinanceTransaction, payOutstandingBalance, businessDate } = erp;

  const [activeTab, setActiveTab] = useState<'dashboard' | 'ledger' | 'folios' | 'payroll' | 'statutory' | 'smartinvoice' | 'banking' | 'reports'>('dashboard');

  const [accounts, setAccounts] = useState(initialLedgerAccounts);
  const [glPostings, setGlPostings] = useState(initialAutoPostings);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [reconciliationItems, setReconciliationItems] = useState(initialReconciliationItems);

  const [manualDr, setManualDr] = useState('1030'); 
  const [manualCr, setManualCr] = useState('4000'); 
  const [manualAmount, setManualAmount] = useState('');
  const [manualDesc, setManualDesc] = useState('');

  const [selectedGuestId, setSelectedGuestId] = useState('');

  const [chargeAmount, setChargeAmount] = useState('');
  const [chargeDesc, setChargeDesc] = useState('');
  const [chargeCategory, setChargeCategory] = useState<'Accommodation' | 'Restaurant' | 'Laundry' | 'Mini Bar' | 'Conference'>('Restaurant');

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Mobile Money' | 'Bank Transfer'>('Cash');
  const [refundAmount, setRefundAmount] = useState('');
  const [discountAmount, setDiscountAmount] = useState('');

  const [submittingInvoiceId, setSubmittingInvoiceId] = useState<string | null>(null);
  const [submissionConsole, setSubmissionConsole] = useState<string[]>([]);
  const [activeFiscalInvoice, setActiveFiscalInvoice] = useState<any | null>(null);

  const [payslipTarget, setPayslipTarget] = useState<any | null>(null);

  const [selectedReport, setSelectedReport] = useState<'daily' | 'monthly' | 'vat' | 'smart' | 'cashflow' | 'pl' | 'balance' | 'trial' | 'aging'>('pl');

  const [localReservations, setLocalReservations] = useState(reservations);
  
  useEffect(() => {
    if (reservations.length > 0) {
      setLocalReservations(reservations);
      if (!selectedGuestId && reservations.length > 0) {
        setSelectedGuestId(reservations[0].id);
      }
    }
  }, [reservations]);

  const [extendedProfiles] = useState(defaultExtendedProfiles);
  const calculateZambianPayroll = (e: any, p: any) => ({});

  const sharedProps = {
    erp,
    reservations,
    staff,
    financeTransactions,
    addFinanceTransaction,
    payOutstandingBalance,
    businessDate,
    setActiveTab,
    accounts, setAccounts,
    glPostings, setGlPostings,
    invoices, setInvoices,
    reconciliationItems, setReconciliationItems,
    manualDr, setManualDr,
    manualCr, setManualCr,
    manualAmount, setManualAmount,
    manualDesc, setManualDesc,
    selectedGuestId, setSelectedGuestId,
    chargeAmount, setChargeAmount,
    chargeDesc, setChargeDesc,
    chargeCategory, setChargeCategory,
    paymentAmount, setPaymentAmount,
    paymentMethod, setPaymentMethod,
    refundAmount, setRefundAmount,
    discountAmount, setDiscountAmount,
    submittingInvoiceId, setSubmittingInvoiceId,
    submissionConsole, setSubmissionConsole,
    activeFiscalInvoice, setActiveFiscalInvoice,
    payslipTarget, setPayslipTarget,
    selectedReport, setSelectedReport,
    localReservations, setLocalReservations,
    extendedProfiles
  };

  const tabs = [
    { id: 'dashboard', label: 'Treasury & Exec', icon: Activity },
    { id: 'ledger', label: 'General Ledger', icon: BookOpen },
    { id: 'folios', label: 'Guest Folios', icon: Users },
    { id: 'payroll', label: 'Payroll & HR', icon: Users },
    { id: 'statutory', label: 'Statutory Returns', icon: Building },
    { id: 'smartinvoice', label: 'Smart Invoice', icon: Receipt },
    { id: 'banking', label: 'Banking & Recon', icon: Landmark },
    { id: 'reports', label: 'Reports', icon: FileSpreadsheet }
  ];

  return (
    <div className="h-full flex flex-col bg-slate-50 relative">
      <PageHeader
        title="Finance & Treasury"
        description="General ledger, guest folios, Zambian payroll, and ZRA smart invoicing."
        actions={
          <button onClick={() => alert('Opening month-end close wizard')} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm">
            <CheckSquare className="w-4 h-4" />
            Month-End Close
          </button>
        }
      />

      <div className="flex-1 flex flex-col min-h-0">
        <div className="px-8 pb-0">
          <div className="flex gap-2 border-b border-slate-200 overflow-x-auto no-scrollbar">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeTab === 'dashboard' && <FinanceDashboard {...sharedProps} />}
              {activeTab === 'ledger' && <Ledger {...sharedProps} />}
              {activeTab === 'folios' && <GuestFolios {...sharedProps} />}
              {activeTab === 'payroll' && <Payroll {...sharedProps} />}
              {activeTab === 'statutory' && <Statutory {...sharedProps} />}
              {activeTab === 'smartinvoice' && <SmartInvoice {...sharedProps} />}
              {activeTab === 'banking' && <Banking {...sharedProps} />}
              {activeTab === 'reports' && <Reports {...sharedProps} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}



// Zambia Hospitality ERP Finance Module - Core Datasets & Configurations

export interface LedgerAccount {
  id: string;
  name: string;
  category: 'Revenue' | 'Expense' | 'Asset' | 'Liability' | 'Equity';
  balance: number;
}

export interface AutoPosting {
  id: string;
  timestamp: string;
  source: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
}

export interface SmartInvoice {
  id: string;
  invoiceNo: string;
  customerName: string;
  tpin: string;
  date: string;
  type: 'Tax Invoice' | 'Credit Note' | 'Debit Note';
  taxableValue: number;
  vatAmount: number;
  totalAmount: number;
  status: 'Submitted' | 'Pending' | 'Failed';
  refNo?: string;
  qrCode?: string;
}

export interface ReconciliationItem {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'deposit' | 'payout';
  channel: 'ZANACO Bank' | 'MTN Mobile Money' | 'Airtel Money' | 'Visa POS' | 'Petty Cash';
  matched: boolean;
}

export const initialLedgerAccounts: LedgerAccount[] = [
  // Assets
  { id: '1000', name: 'ZANACO Operating Account', category: 'Asset', balance: 425000 },
  { id: '1010', name: 'MTN Mobile Money Wallet', category: 'Asset', balance: 12800 },
  { id: '1020', name: 'Visa POS Clearing', category: 'Asset', balance: 45300 },
  { id: '1030', name: 'Petty Cash Box', category: 'Asset', balance: 2450 },
  { id: '1100', name: 'Guest Ledger (Receivables)', category: 'Asset', balance: 6750 },
  { id: '1500', name: 'Lodge Land & Buildings', category: 'Asset', balance: 4500000 },
  { id: '1550', name: 'Kitchen & Restaurant Equipment', category: 'Asset', balance: 320000 },

  // Liabilities
  { id: '2000', name: 'Accounts Payable', category: 'Liability', balance: 18500 },
  { id: '2100', name: 'ZRA VAT Collected (16%)', category: 'Liability', balance: 8112 },
  { id: '2110', name: 'PAYE Tax Payable', category: 'Liability', balance: 14200 },
  { id: '2120', name: 'NAPSA Contribution Payable', category: 'Liability', balance: 6250 },
  { id: '2130', name: 'NHIMA Contribution Payable', category: 'Liability', balance: 2150 },
  { id: '2200', name: 'Prepaid Guest Deposits', category: 'Liability', balance: 3500 },

  // Equity
  { id: '3000', name: 'Owners Capital', category: 'Equity', balance: 4800000 },
  { id: '3100', name: 'Retained Earnings', category: 'Equity', balance: 432500 },

  // Revenue
  { id: '4000', name: 'Accommodation Revenue', category: 'Revenue', balance: 45300 },
  { id: '4100', name: 'Restaurant F&B POS Sales', category: 'Revenue', balance: 8950 },
  { id: '4200', name: 'Laundry Service Revenue', category: 'Revenue', balance: 1450 },
  { id: '4300', name: 'Conference & Events Space', category: 'Revenue', balance: 12500 },
  { id: '4400', name: 'Mini-Bar Charges', category: 'Revenue', balance: 820 },

  // Expenses
  { id: '5000', name: 'Salaries & Wages', category: 'Expense', balance: 65400 },
  { id: '5100', name: 'F&B Food Provisions', category: 'Expense', balance: 12400 },
  { id: '5200', name: 'Lodge Utilities (ZESCO Power/Water)', category: 'Expense', balance: 8500 },
  { id: '5300', name: 'Marketing & Booking Commission', category: 'Expense', balance: 4200 },
  { id: '5400', name: 'Property Maintenance & Repairs', category: 'Expense', balance: 3100 },
  { id: '5500', name: 'Laundry Detergents & Amenities', category: 'Expense', balance: 1850 },
];

export const initialAutoPostings: AutoPosting[] = [
  {
    id: 'SYS-GL-049',
    timestamp: '2026-07-11 11:30',
    source: 'Front Desk PMS',
    description: 'Room 402 Checkout - Mwansa Chibesa Folio Settlement',
    debitAccount: 'ZANACO Operating Account',
    creditAccount: 'Guest Ledger (Receivables)',
    amount: 4850.00
  },
  {
    id: 'SYS-GL-050',
    timestamp: '2026-07-11 13:15',
    source: 'Restaurant POS',
    description: 'POS Bill Receipt #90218 - Cash Sale Dinner Service',
    debitAccount: 'Petty Cash Box',
    creditAccount: 'Restaurant F&B POS Sales',
    amount: 1120.00
  },
  {
    id: 'SYS-GL-051',
    timestamp: '2026-07-11 15:45',
    source: 'Housekeeping Desk',
    description: 'Room 205 Laundry Charge Posted to Folio',
    debitAccount: 'Guest Ledger (Receivables)',
    creditAccount: 'Laundry Service Revenue',
    amount: 250.00
  },
  {
    id: 'SYS-GL-052',
    timestamp: '2026-07-11 23:59',
    source: 'Night Audit System',
    description: 'Auto-Accrual Night Posting: Room Accommodation Charges',
    debitAccount: 'Guest Ledger (Receivables)',
    creditAccount: 'Accommodation Revenue',
    amount: 9800.00
  },
  {
    id: 'SYS-GL-053',
    timestamp: '2026-07-12 08:30',
    source: 'Front Desk PMS',
    description: 'Room 205 Checkout - Elizabeth Harrington Folio Settlement',
    debitAccount: 'Visa POS Clearing',
    creditAccount: 'Guest Ledger (Receivables)',
    amount: 3600.00
  }
];

export const initialInvoices: SmartInvoice[] = [
  {
    id: 'INV-2026-0041',
    invoiceNo: 'WH-INV-2026-00041',
    customerName: 'Mwansa Chibesa',
    tpin: '1004128930',
    date: '2026-07-11',
    type: 'Tax Invoice',
    taxableValue: 4181.03,
    vatAmount: 668.97,
    totalAmount: 4850.00,
    status: 'Submitted',
    refNo: 'ESD-ZRA-401928-2026',
    qrCode: 'zra-verified-qr-mwansa-4850'
  },
  {
    id: 'INV-2026-0042',
    invoiceNo: 'WH-INV-2026-00042',
    customerName: 'Elizabeth Harrington',
    tpin: '2210293812',
    date: '2026-07-11',
    type: 'Tax Invoice',
    taxableValue: 6206.90,
    vatAmount: 993.10,
    totalAmount: 7200.00,
    status: 'Submitted',
    refNo: 'ESD-ZRA-401929-2026',
    qrCode: 'zra-verified-qr-elizabeth-7200'
  },
  {
    id: 'INV-2026-0043',
    invoiceNo: 'WH-INV-2026-00043',
    customerName: 'Kondwani Phiri',
    tpin: '1002938102',
    date: '2026-07-11',
    type: 'Tax Invoice',
    taxableValue: 1551.72,
    vatAmount: 248.28,
    totalAmount: 1800.00,
    status: 'Pending',
  },
  {
    id: 'INV-2026-0044',
    invoiceNo: 'WH-INV-2026-00044',
    customerName: 'Chisamba Mining Corp',
    tpin: '1009827103',
    date: '2026-07-12',
    type: 'Tax Invoice',
    taxableValue: 10775.86,
    vatAmount: 1724.14,
    totalAmount: 12500.00,
    status: 'Pending',
  }
];

export const initialReconciliationItems: ReconciliationItem[] = [
  {
    id: 'REC-001',
    date: '2026-07-11',
    description: 'Visa POS Settlement - Merchant Payout',
    amount: 24300,
    type: 'deposit',
    channel: 'Visa POS',
    matched: false
  },
  {
    id: 'REC-002',
    date: '2026-07-11',
    description: 'MTN MoMo Settlement - PayIn API Sweep',
    amount: 7800,
    type: 'deposit',
    channel: 'MTN Mobile Money',
    matched: false
  },
  {
    id: 'REC-003',
    date: '2026-07-11',
    description: 'Supplier Invoice Payment - Food provisions',
    amount: 4500,
    type: 'payout',
    channel: 'ZANACO Bank',
    matched: false
  },
  {
    id: 'REC-004',
    date: '2026-07-12',
    description: 'Lodge Fuel Petty Cash Purchase',
    amount: 850,
    type: 'payout',
    channel: 'Petty Cash',
    matched: false
  }
];

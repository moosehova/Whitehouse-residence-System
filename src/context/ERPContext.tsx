import { ConnectionManager } from "../services/ConnectionManager";
import { ErrorService } from "../services/ErrorService";
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, doc, getDocFromServer } from 'firebase/firestore';
import { db } from '../lib/firebase';


// Industry standard types for Pebbles White House Lodge ERP
export type UserRole = 'admin' | 'manager' | 'reception' | 'housekeeping' | 'chef' | 'waiter' | 'accountant' | 'hr' | 'maintenance';

export type RoomStatus = 'available' | 'occupied' | 'dirty' | 'maintenance';
export type RoomType = 'Standard' | 'Double' | 'Suite' | 'Deluxe' | 'Executive';

export interface Room {
  id: string;
  number: string;
  type: RoomType;
  status: RoomStatus;
  price: number;
  floor: number;
  assignedStaff?: string;
  housekeepingStatus: 'dirty' | 'cleaning' | 'inspected' | 'ready';
}

export type BookingSource = 
  | 'website' 
  | 'booking.com' 
  | 'expedia' 
  | 'walk-in' 
  | 'travel-agent' 
  | 'corporate' 
  | 'phone' 
  | 'whatsapp';

export type ReservationStatus = 
  | 'confirmed' 
  | 'checked-in' 
  | 'checked-out' 
  | 'cancelled' 
  | 'no-show' 
  | 'pending-payment' 
  | 'vip' 
  | 'group' 
  | 'corporate';

export type PaymentStatus = 
  | 'paid' 
  | 'deposit' 
  | 'pending' 
  | 'outstanding' 
  | 'refunded' 
  | 'credit';

export interface EnterpriseReservation {
  id: string; // PMS Reservation Ref (e.g. WH-40293)
  guestName: string;
  email: string;
  phone: string;
  nationality: 'ZM' | 'US' | 'UK' | 'ZA' | 'DE';
  loyaltyLevel: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'VIP';
  isReturning: boolean;
  bookingSource: BookingSource;
  adults: number;
  children: number;
  roomNumber: string;
  roomType: RoomType;
  checkInDate: string; // YYYY-MM-DD
  checkInTime: string; // HH:MM
  checkOutDate: string;
  checkOutTime: string;
  status: ReservationStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  depositPaid: number;
  balanceOutstanding: number;
  passportNumber?: string;
  charges: { id: string; description: string; amount: number; date: string }[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Amenities' | 'Food & Beverage' | 'Linen' | 'Cleaning Supply';
  quantity: number;
  unit: string;
  minLevel: number;
  price: number;
}

export interface MaintenanceRequest {
  id: string;
  roomNumber: string;
  issue: string;
  status: 'pending' | 'in-progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  assignedTo?: string;
}

export interface HousekeepingTask {
  id: string;
  roomNumber: string;
  type: 'Full Clean' | 'Touch Up' | 'Turn Down';
  status: 'pending' | 'cleaning' | 'inspected' | 'ready';
  assignedTo: string;
  updatedAt: string;
}

export interface StaffMember {
  id: string;
  name: string;
  department: 'Front Office' | 'Housekeeping' | 'Food & Beverage' | 'Accounts' | 'HR' | 'Maintenance';
  position: string;
  salary: number;
  joinDate: string;
  email: string;
  shift: 'Day' | 'Night' | 'Off';
}

export interface FinanceTransaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  timestamp: string;
}

export interface QuotationLineItem {
  id: string;
  type: "Accommodation" | "Conference" | "Catering" | "Transfer" | "Other";
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  date: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName?: string;
  eventDate?: string;
  lineItems: QuotationLineItem[];
  subtotal: number;
  vat: number;
  discount: number;
  total: number;
  status: "Draft" | "Sent" | "Accepted" | "Rejected" | "Converted";
  generatedBy: string;
  notes?: string;
}

export interface EnterpriseDocument {
  id: string;
  documentNumber: string;
  type: string;
  referenceId?: string;
  relatedName: string;
  dateGenerated: string;
  generatedBy: string;
  status: "Draft" | "Approved" | "Paid" | "Cancelled" | "Voided" | "Sent";
  contentData: any;
}

export interface NightAuditReport {
  date: string;
  completedAt: string;
  auditor: string;
  totalRevenue: number;
  occupancyPercent: number;
  adr: number;
  revpar: number;
  postedRoomCharges: number;
}

interface ERPContextType {
  reservations: EnterpriseReservation[];
  rooms: Room[];
  inventory: InventoryItem[];
  maintenanceRequests: MaintenanceRequest[];
  housekeepingTasks: HousekeepingTask[];
  staff: StaffMember[];
  financeTransactions: FinanceTransaction[];
  notifications: string[];
  documents: EnterpriseDocument[];
  quotations: Quotation[];
  nightAuditHistory: NightAuditReport[];
  // Centralized KPIs
  todayRevenue: number;
  occupancyRate: number;
  dirtyRooms: number;
  availableRooms: number;
  guestCount: number;
  outstandingBalance: number;
  businessDate: string;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentProperty: string;
  setActiveModule: (module: string) => void;
  setCurrentProperty: (property: string) => void;
  
  // PMS Operations
  checkInGuest: (id: string) => void;
  checkOutGuest: (id: string) => void;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  payOutstandingBalance: (id: string, amount: number) => void;
  addReservation: (res: Omit<EnterpriseReservation, 'charges'>) => void;
  postRoomCharge: (roomNumber: string, amount: number, description: string) => Promise<boolean>;
  
  // Housekeeping & Maintenance
  updateHousekeepingTask: (id: string, status: HousekeepingTask['status']) => void;
  addMaintenanceRequest: (roomNumber: string, issue: string, priority: 'low' | 'medium' | 'high') => void;
  resolveMaintenance: (id: string) => void;
  
  // Inventory
  adjustStock: (id: string, amount: number) => void;
  
  // System Controls
  runNightAudit: () => Promise<void>;
  addNotification: (msg: string) => void;
  addFinanceTransaction: (tx: Omit<FinanceTransaction, 'id' | 'timestamp'>) => void;
  fetchAllData: () => Promise<void>;
  saveDocument: (doc: Omit<EnterpriseDocument, "id">) => Promise<void>;
  saveQuotation: (quo: Omit<Quotation, "id">) => Promise<void>;
  addStaffMember: (member: Omit<StaffMember, "id">) => Promise<void>;
}

const ERPContext = createContext<ERPContextType | undefined>(undefined);

const initialRooms: Room[] = [
  { id: '1', number: '101', type: 'Standard', status: 'occupied', price: 950, floor: 1, housekeepingStatus: 'inspected' },
  { id: '2', number: '102', type: 'Deluxe', status: 'available', price: 1250, floor: 1, housekeepingStatus: 'ready' },
  { id: '3', number: '103', type: 'Standard', status: 'maintenance', price: 950, floor: 1, housekeepingStatus: 'dirty' },
  { id: '4', number: '104', type: 'Standard', status: 'available', price: 950, floor: 1, housekeepingStatus: 'ready' },
  { id: '5', number: '110', type: 'Executive', status: 'available', price: 2500, floor: 1, housekeepingStatus: 'ready' },
  { id: '6', number: '201', type: 'Suite', status: 'occupied', price: 3200, floor: 2, housekeepingStatus: 'inspected' },
  { id: '7', number: '202', type: 'Double', status: 'dirty', price: 1100, floor: 2, housekeepingStatus: 'dirty' },
  { id: '8', number: '205', type: 'Deluxe', status: 'occupied', price: 1250, floor: 2, housekeepingStatus: 'inspected' },
  { id: '9', number: '301', type: 'Suite', status: 'available', price: 3200, floor: 3, housekeepingStatus: 'ready' },
  { id: '10', number: '402', type: 'Executive', status: 'occupied', price: 4850, floor: 4, housekeepingStatus: 'inspected' },
];

const initialReservations: EnterpriseReservation[] = [
  {
    id: 'WH-40293',
    guestName: 'Mwansa Chibesa',
    email: 'mwansa.chibesa@coppersand.co.zm',
    phone: '+260 97 7123456',
    nationality: 'ZM',
    loyaltyLevel: 'VIP',
    isReturning: true,
    bookingSource: 'corporate',
    adults: 2,
    children: 1,
    roomNumber: '402',
    roomType: 'Executive',
    checkInDate: '2026-07-11',
    checkInTime: '13:30',
    checkOutDate: '2026-07-15',
    checkOutTime: '11:00',
    status: 'vip',
    paymentStatus: 'paid',
    totalAmount: 4850.00,
    depositPaid: 4850.00,
    balanceOutstanding: 0.00,
    passportNumber: 'ZM8841029',
    charges: [
      { id: 'C1', description: 'Overnight Stay (3 Nights)', amount: 4850.00, date: '2026-07-11' }
    ]
  },
  {
    id: 'WH-20512',
    guestName: 'Elizabeth Harrington',
    email: 'elizabeth.h@harrington-ventures.com',
    phone: '+1 (415) 555-0192',
    nationality: 'US',
    loyaltyLevel: 'Platinum',
    isReturning: true,
    bookingSource: 'booking.com',
    adults: 2,
    children: 0,
    roomNumber: '205',
    roomType: 'Deluxe',
    checkInDate: '2026-07-12',
    checkInTime: '14:00',
    checkOutDate: '2026-07-18',
    checkOutTime: '10:00',
    status: 'checked-in',
    paymentStatus: 'deposit',
    totalAmount: 7200.00,
    depositPaid: 3600.00,
    balanceOutstanding: 3600.00,
    passportNumber: 'US441293041',
    charges: [
      { id: 'C1', description: 'Room Charge Deposit', amount: 3600.00, date: '2026-07-12' }
    ]
  },
  {
    id: 'WH-30188',
    guestName: 'John Botha',
    email: 'j.botha@safari-escapes.co.za',
    phone: '+27 82 456 7890',
    nationality: 'ZA',
    loyaltyLevel: 'Gold',
    isReturning: false,
    bookingSource: 'travel-agent',
    adults: 1,
    children: 0,
    roomNumber: '301',
    roomType: 'Suite',
    checkInDate: '2026-07-11',
    checkInTime: '11:15',
    checkOutDate: '2026-07-13',
    checkOutTime: '12:00',
    status: 'checked-out',
    paymentStatus: 'paid',
    totalAmount: 3200.00,
    depositPaid: 3200.00,
    balanceOutstanding: 0.00,
    passportNumber: 'ZA902198B',
    charges: [
      { id: 'C1', description: 'Overnight Stay (Suite)', amount: 3200.00, date: '2026-07-11' }
    ]
  },
  {
    id: 'WH-10394',
    guestName: 'Kondwani Phiri',
    email: 'k.phiri@zamtel.zm',
    phone: '+260 96 6889922',
    nationality: 'ZM',
    loyaltyLevel: 'Silver',
    isReturning: true,
    bookingSource: 'walk-in',
    adults: 1,
    children: 0,
    roomNumber: '103',
    roomType: 'Standard',
    checkInDate: '2026-07-11',
    checkInTime: '15:45',
    checkOutDate: '2026-07-14',
    checkOutTime: '10:00',
    status: 'pending-payment',
    paymentStatus: 'outstanding',
    totalAmount: 1800.00,
    depositPaid: 0.00,
    balanceOutstanding: 1800.00,
    passportNumber: 'ZM1029388',
    charges: [
      { id: 'C1', description: 'Room Charge (Standard)', amount: 1800.00, date: '2026-07-11' }
    ]
  }
];

const initialInventory: InventoryItem[] = [
  { id: 'I1', name: 'Standard Soap 50g', category: 'Amenities', quantity: 14, unit: 'pcs', minLevel: 100, price: 4.5 },
  { id: 'I2', name: 'Still Water 500ml', category: 'Food & Beverage', quantity: 48, unit: 'bottles', minLevel: 200, price: 12.0 },
  { id: 'I3', name: 'Luxury Cotton Sheet', category: 'Linen', quantity: 120, unit: 'pcs', minLevel: 50, price: 350.0 },
  { id: 'I4', name: 'Zambian House Coffee 250g', category: 'Food & Beverage', quantity: 18, unit: 'bags', minLevel: 40, price: 85.0 },
  { id: 'I5', name: 'Multipurpose Sanitizer', category: 'Cleaning Supply', quantity: 60, unit: 'liters', minLevel: 30, price: 45.0 }
];

const initialStaff: StaffMember[] = [
  { id: 'S1', name: 'Mary Phiri', department: 'Housekeeping', position: 'Supervisor', salary: 4500, joinDate: '2024-03-12', email: 'mary.p@whitehouse.com', shift: 'Day' },
  { id: 'S2', name: 'Chanda Kapwepwe', department: 'Front Office', position: 'Duty Manager', salary: 6800, joinDate: '2023-01-15', email: 'chanda.k@whitehouse.com', shift: 'Day' },
  { id: 'S3', name: 'Michael Tembo', department: 'Maintenance', position: 'Lead Technician', salary: 5000, joinDate: '2024-05-20', email: 'michael.t@whitehouse.com', shift: 'Day' },
  { id: 'S4', name: 'Evelyn Mwansa', department: 'Housekeeping', position: 'Attendant', salary: 3200, joinDate: '2025-02-10', email: 'evelyn.m@whitehouse.com', shift: 'Day' },
  { id: 'S5', name: 'Brighton Zulu', department: 'Food & Beverage', position: 'Head Chef', salary: 7500, joinDate: '2022-11-01', email: 'brighton.z@whitehouse.com', shift: 'Day' }
];

const initialMaintenance: MaintenanceRequest[] = [
  { id: 'M1', roomNumber: '103', issue: 'Air Conditioner failure and noise', status: 'pending', priority: 'high', createdAt: '2026-07-11 10:20' }
];

const initialHousekeeping: HousekeepingTask[] = [
  { id: 'H1', roomNumber: '202', type: 'Full Clean', status: 'pending', assignedTo: 'Evelyn Mwansa', updatedAt: '2026-07-11 11:00' },
  { id: 'H2', roomNumber: '103', type: 'Touch Up', status: 'pending', assignedTo: 'Mary Phiri', updatedAt: '2026-07-11 11:30' }
];

const initialTransactions: FinanceTransaction[] = [
  { id: 'T1', amount: 4850.00, type: 'income', category: 'Lodging', description: 'Mwansa Chibesa - Room bill', timestamp: '2026-07-11 14:00' },
  { id: 'T2', amount: 3600.00, type: 'income', category: 'Lodging', description: 'Elizabeth Harrington - Partial deposit', timestamp: '2026-07-11 15:30' },
  { id: 'T3', amount: 1500.00, type: 'expense', category: 'Supplies', description: 'Purchase of toilet amenities & soap stock', timestamp: '2026-07-11 16:15' }
];

export const ERPProvider: React.FC<{
  children: React.ReactNode;
  initialRole: UserRole;
  initialProperty: string;
}> = ({ children, initialRole, initialProperty }) => {
  // Role and property are supplied from the authenticated Better Auth session.
  // This is UI state only; API authorization must independently verify the session.
  const [currentRole, setCurrentRole] = useState<UserRole>(initialRole);
  const [currentProperty, setCurrentProperty] = useState<string>(initialProperty);
  const [reservations, setReservations] = useState<EnterpriseReservation[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([]);
  const [housekeepingTasks, setHousekeepingTasks] = useState<HousekeepingTask[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [financeTransactions, setFinanceTransactions] = useState<FinanceTransaction[]>([]);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [businessDate, setBusinessDate] = useState<string>('2026-07-11');
  const [nightAuditHistory, setNightAuditHistory] = useState<NightAuditReport[]>([]);
  const [documents, setDocuments] = useState<EnterpriseDocument[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);

  // Robust loader to sync full state with backend
  const fetchAllData = async () => {
    try {
      const docsRes = await fetch("/api/documents");
      if (docsRes.ok) setDocuments(await docsRes.json());
      const quoRes = await fetch("/api/quotations");
      if (quoRes.ok) setQuotations(await quoRes.json());
    } catch(e) { console.error("Docs load error", e); }
    try {
      const safeFetch = async (url: string, fallback: any = []) => {
        try {
          const res = await fetch(url);
          if (!res.ok) {
            console.warn(`⚠️ SafeFetch failed for ${url} (status: ${res.status})`);
            return fallback;
          }
          return await res.json();
        } catch (err) {
          console.error(`❌ SafeFetch error for ${url}:`, err);
          return fallback;
        }
      };

      const [
        roomsRes,
        resvRes,
        invRes,
        staffRes,
        transRes,
        maintRes,
        houseRes,
        notifRes,
        auditHistoryRes
      ] = await Promise.all([
        safeFetch('/api/rooms', []),
        safeFetch('/api/reservations', []),
        safeFetch('/api/inventory', []),
        safeFetch('/api/staff', []),
        safeFetch('/api/transactions', []),
        safeFetch('/api/maintenance', []),
        safeFetch('/api/housekeeping', []),
        safeFetch('/api/notifications', []),
        safeFetch('/api/night-audit-history', []),
      ]);

      setRooms(roomsRes);
      setReservations(resvRes);
      setInventory(invRes);
      setStaff(staffRes);
      setFinanceTransactions(transRes);
      setMaintenanceRequests(maintRes);
      setHousekeepingTasks(houseRes);
      setNotifications(notifRes);
      setNightAuditHistory(auditHistoryRes);

      // Dynamically sync businessDate based on night audit history length/date
      if (auditHistoryRes && auditHistoryRes.length > 0) {
        const lastAudit = auditHistoryRes[0]; // Sorted by timestamp/date descending usually
        const parts = lastAudit.date.split('-');
        const nextDateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]) + 1);
        setBusinessDate(nextDateObj.toISOString().split('T')[0]);
      } else {
        setBusinessDate('2026-07-11');
      }
    } catch (err) {
      console.error('❌ Error synchronizing client ERP state from REST API:', err);
    }
  };

  useEffect(() => {
    let unsubscribes: (() => void)[] = [];
    let isMounted = true;

    const setupListeners = async () => {
      try {
        // Test connection to ensure Firestore is accessible
        await getDocFromServer(doc(db, 'test', 'connection')).catch(() => {});

        const collections = [
          { name: 'rooms', setter: setRooms },
          { name: 'reservations', setter: setReservations },
          { name: 'inventory', setter: setInventory },
          { name: 'staff', setter: setStaff },
          { name: 'transactions', setter: setFinanceTransactions },
          { name: 'maintenance', setter: setMaintenanceRequests },
          { name: 'housekeeping', setter: setHousekeepingTasks },
          { 
            name: 'notifications', 
            setter: (data: any[]) => {
              const sorted = data.sort((a, b) => b.timestamp ? b.timestamp.localeCompare(a.timestamp) : 0);
              setNotifications(sorted.map(n => n.message || n));
            } 
          },
          { 
            name: 'night_audit_history', 
            setter: (data: any[]) => {
              setNightAuditHistory(data);
              if (data && data.length > 0) {
                const lastAudit = data[0];
                const parts = lastAudit.date.split('-');
                const nextDateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]) + 1);
                setBusinessDate(nextDateObj.toISOString().split('T')[0]);
              }
            } 
          }
        ];

        let pollingStarted = false;
        const startPollingFallback = () => {
          if (!isMounted || pollingStarted) return;
          pollingStarted = true;
          console.log("🔄 [ERPContext] Starting HTTP polling fallback to Express backend API...");
          fetchAllData();

          const interval = setInterval(fetchAllData, 10000);
          unsubscribes.push(() => clearInterval(interval));
        };

        collections.forEach(({ name, setter }) => {
          const unsub = onSnapshot(collection(db, name), { includeMetadataChanges: true }, (snapshot) => {
            const list: any[] = [];
            snapshot.forEach((docSnap) => {
              const data = docSnap.data();
              list.push({ id: docSnap.id, ...data });
            });
            setter(list);
            ConnectionManager.updateStatus("firestore", "online");
          }, (error) => {
            ConnectionManager.updateStatus("firestore", "offline");
            ErrorService.report("firestore", "high", `Firestore Listen failed for ${name}: ${error.message}`);
            console.warn(`Firestore listener error on ${name}, switching to polling fallback:`, error);
            startPollingFallback();
          });
          unsubscribes.push(unsub);
        });

      } catch (err) {
        console.warn('Firestore real-time listeners initialization failed, running in polling-only fallback mode.', err);
        fetchAllData

        const interval = setInterval(fetchAllData, 10000);
        unsubscribes.push(() => clearInterval(interval));
      }
    };

    setupListeners();

  



  return () => {
      isMounted = false;
      unsubscribes.forEach(unsub => unsub());
    };
  }, []);

  const todayRevenue = useMemo(() => {
    return financeTransactions
      .filter(t => t.type === 'income' && t.timestamp.startsWith(businessDate))
      .reduce((sum, t) => sum + t.amount, 0);
  }, [financeTransactions, businessDate]);

  const occupancyRate = useMemo(() => {
    const occupied = rooms.filter(r => r.status === 'occupied').length;
    return rooms.length > 0 ? Math.round((occupied / rooms.length) * 100) : 0;
  }, [rooms]);

  const dirtyRooms = useMemo(() => {
    return rooms.filter(r => r.housekeepingStatus === 'dirty').length;
  }, [rooms]);

  const availableRooms = useMemo(() => {
    return rooms.filter(r => r.status === 'available').length;
  }, [rooms]);

  const guestCount = useMemo(() => {
    return reservations.filter(r => r.status === 'checked-in').reduce((sum, r) => sum + r.adults + r.children, 0);
  }, [reservations]);

  const outstandingBalance = useMemo(() => {
    return reservations.filter(r => r.balanceOutstanding > 0).reduce((sum, r) => sum + r.balanceOutstanding, 0);
  }, [reservations]);

  // Event Broadcaster helper
  const triggerEvent = async (type: string, payload: any) => {
    ConnectionManager.queueForSync({
      url: '/api/events',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, payload })
    });
  };

  // PMS actions
  const checkInGuest = async (id: string) => {
    const resv = reservations.find(r => r.id === id);
    if (resv) {
      // Optimistic update
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'checked-in' } : r));
      setRooms(prev => prev.map(room => room.number === resv.roomNumber ? { ...room, status: 'occupied' } : room));
      
      try {
        await triggerEvent('GuestCheckedIn', { reservationId: id, roomNumber: resv.roomNumber });
      } catch (err) {
        console.error('❌ Check-in trigger failed:', err);
      }
    }
  };

  const checkOutGuest = async (id: string) => {
    const resv = reservations.find(r => r.id === id);
    if (resv) {
      // Optimistic update
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'checked-out' } : r));
      setRooms(prev => prev.map(room => room.number === resv.roomNumber ? { ...room, status: 'dirty', housekeepingStatus: 'dirty' } : room));
      
      try {
        await triggerEvent('GuestCheckedOut', { reservationId: id, roomNumber: resv.roomNumber });
      } catch (err) {
        console.error('❌ Checkout trigger failed:', err);
      }
    }
  };

  const updateReservationStatus = async (id: string, status: ReservationStatus) => {
    const resv = reservations.find(r => r.id === id);
    if (resv) {
      if (status === 'checked-in' || status === 'vip') {
        await checkInGuest(id);
      } else if (status === 'checked-out') {
        await checkOutGuest(id);
      } else {
        setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r));
        ConnectionManager.queueForSync({
          url: `/api/reservations/${id}`,
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        });
      }
    }
  };

  const payOutstandingBalance = async (id: string, amount: number) => {
    setReservations(prev => prev.map(r => r.id === id ? { ...r, balanceOutstanding: Math.max(0, r.balanceOutstanding - amount) } : r));
    ConnectionManager.queueForSync({
      url: `/api/reservations/${id}/payment`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount })
    });
  };

  const addReservation = async (res: Omit<EnterpriseReservation, 'charges'>) => {
    const newRes: EnterpriseReservation = {
      ...res,
      charges: [
        { id: `CH-${Date.now()}`, description: 'Room Accommodation Charge', amount: res.totalAmount, date: res.checkInDate }
      ]
    };
    setReservations(prev => [...prev, newRes]);
    ConnectionManager.queueForSync({
      url: '/api/reservations',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRes)
    });
  };

  // POS integration connected directly to Event Engine
  const postRoomCharge = async (roomNumber: string, amount: number, description: string): Promise<boolean> => {
    const resv = reservations.find(r => r.roomNumber === roomNumber && (r.status === 'checked-in' || r.status === 'vip'));
    if (resv) {
      try {
        await triggerEvent('POSOrderPosted', { roomNumber, amount, description });
        return true;
      } catch (err) {
        console.error('❌ Failed posting POS charge:', err);
        return false;
      }
    }
    return false;
  };

  const updateHousekeepingTask = async (id: string, status: HousekeepingTask['status']) => {
    const task = housekeepingTasks.find(t => t.id === id);
    if (task) {
      if (status === 'cleaning') {
        try {
          await triggerEvent('HousekeepingStarted', { taskId: id, attendantName: task.assignedTo || 'Unassigned' });
        } catch (err) {
          console.error('❌ Failed starting housekeeping task:', err);
        }
      } else if (status === 'ready') {
        try {
          await triggerEvent('RoomInspectionPassed', { taskId: id });
        } catch (err) {
          console.error('❌ Failed completing housekeeping task:', err);
        }
      } else {
        try {
          await fetch(`/api/housekeeping/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
          });
          await fetchAllData();
        } catch (err) {
          console.error('❌ Failed updating housekeeping task:', err);
        }
      }
    }
  };

  const addMaintenanceRequest = async (roomNumber: string, issue: string, priority: 'low' | 'medium' | 'high') => {
    try {
      await triggerEvent('MaintenanceReported', { roomNumber, issue, priority });
    } catch (err) {
      console.error('❌ Failed adding maintenance request:', err);
    }
  };

  const resolveMaintenance = async (id: string) => {
    try {
      await triggerEvent('MaintenanceResolved', { requestId: id });
    } catch (err) {
      console.error('❌ Failed resolving maintenance:', err);
    }
  };

  const adjustStock = async (id: string, amount: number) => {
    const item = inventory.find(i => i.id === id);
    if (item) {
      const newQty = item.quantity + amount;
      setInventory(prev => prev.map(i => i.id === id ? { ...i, quantity: newQty } : i));
      ConnectionManager.queueForSync({
        url: `/api/inventory/${id}`,
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQty })
      });
      if (amount < 0) {
        await triggerEvent('InventoryConsumed', { itemId: id, amount: Math.abs(amount) });
      }
    }
  };

  // Run Night Audit via backend NightAuditCompleted event
  const runNightAudit = async () => {
    return new Promise<void>(async (resolve) => {
      await triggerEvent('NightAuditCompleted', { completedBy: 'Chanda Kapwepwe (Duty Manager)', businessDate });
      setTimeout(() => {
        resolve();
      }, 1500);
    });
  };

  const addNotification = async (msg: string) => {
    setNotifications(prev => [msg, ...prev]);
    ConnectionManager.queueForSync({
      url: '/api/notifications',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg })
    });
  };

  const saveDocument = async (doc: Omit<EnterpriseDocument, "id">) => {
    const saved = { ...doc, id: `DOC-${Date.now()}` };
    setDocuments(prev => [saved as EnterpriseDocument, ...prev]);
    addNotification(`Document ${saved.documentNumber} generated`);
    ConnectionManager.queueForSync({
      url: "/api/documents",
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-role": currentRole },
      body: JSON.stringify(doc)
    });
  };

  const saveQuotation = async (quo: Omit<Quotation, "id">) => {
    const saved = { ...quo, id: `QUO-${Date.now()}` };
    setQuotations(prev => [saved as Quotation, ...prev]);
    addNotification(`Quotation ${saved.quotationNumber} saved`);
    ConnectionManager.queueForSync({
      url: "/api/quotations",
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-role": currentRole },
      body: JSON.stringify(quo)
    });
  };

  const addFinanceTransaction = async (tx: Omit<FinanceTransaction, 'id' | 'timestamp'>) => {
    const newTx: FinanceTransaction = {
      ...tx,
      id: `TX-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    setFinanceTransactions(prev => [...prev, newTx]);
    ConnectionManager.queueForSync({
      url: '/api/transactions',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTx)
    });
  };

  const addStaffMember = async (member: Omit<StaffMember, "id">) => {
    const id = `S${Math.floor(10 + Math.random() * 90)}`;
    const newMember: StaffMember = {
      ...member,
      id,
      joinDate: member.joinDate || new Date().toISOString().split('T')[0]
    };
    setStaff(prev => [...prev, newMember]);
    addNotification(`Staff member ${newMember.name} added to roster`);
    ConnectionManager.queueForSync({
      url: '/api/staff',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMember)
    });
  };

  return (
    <ERPContext.Provider value={{
      reservations,
      rooms,
      inventory,
      maintenanceRequests,
      housekeepingTasks,
      staff,
      financeTransactions,
      notifications,
      nightAuditHistory,
        documents,
        quotations,
        saveDocument,
        saveQuotation,
      businessDate,
      currentRole,
      setCurrentRole,
      currentProperty,
      setCurrentProperty,
      checkInGuest,
      checkOutGuest,
      updateReservationStatus,
      payOutstandingBalance,
      addReservation,
      postRoomCharge,
      updateHousekeepingTask,
      addMaintenanceRequest,
      resolveMaintenance,
      adjustStock,
      runNightAudit,
      addNotification,
      addFinanceTransaction,
      addStaffMember,
      fetchAllData,
      todayRevenue,
      occupancyRate,
      dirtyRooms,
      availableRooms,
      guestCount,
      outstandingBalance,
      setActiveModule: (m: string) => {}
    }}>
      {children}
    </ERPContext.Provider>
  );
};

export const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) throw new Error('useERP must be used within an ERPProvider');
  return context;
};

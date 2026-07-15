import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc, deleteDoc, getDocs, collection } from 'firebase/firestore';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

export const DEFAULT_PROPERTY_ID = "Lusaka_Branch_001";

// Seeding Initial Data structure (completely consistent with client ERP types)
export const initialRooms = [
  { id: '1', number: '101', type: 'Standard', status: 'occupied', price: 950, floor: 1, housekeepingStatus: 'inspected', propertyId: DEFAULT_PROPERTY_ID },
  { id: '2', number: '102', type: 'Deluxe', status: 'available', price: 1250, floor: 1, housekeepingStatus: 'ready', propertyId: DEFAULT_PROPERTY_ID },
  { id: '3', number: '103', type: 'Standard', status: 'maintenance', price: 950, floor: 1, housekeepingStatus: 'dirty', propertyId: DEFAULT_PROPERTY_ID },
  { id: '4', number: '104', type: 'Standard', status: 'available', price: 950, floor: 1, housekeepingStatus: 'ready', propertyId: DEFAULT_PROPERTY_ID },
  { id: '5', number: '110', type: 'Executive', status: 'available', price: 2500, floor: 1, housekeepingStatus: 'ready', propertyId: DEFAULT_PROPERTY_ID },
  { id: '6', number: '201', type: 'Suite', status: 'occupied', price: 3200, floor: 2, housekeepingStatus: 'inspected', propertyId: DEFAULT_PROPERTY_ID },
  { id: '7', number: '202', type: 'Double', status: 'dirty', price: 1100, floor: 2, housekeepingStatus: 'dirty', propertyId: DEFAULT_PROPERTY_ID },
  { id: '8', number: '205', type: 'Deluxe', status: 'occupied', price: 1250, floor: 2, housekeepingStatus: 'inspected', propertyId: DEFAULT_PROPERTY_ID },
  { id: '9', number: '301', type: 'Suite', status: 'available', price: 3200, floor: 3, housekeepingStatus: 'ready', propertyId: DEFAULT_PROPERTY_ID },
  { id: '10', number: '402', type: 'Executive', status: 'occupied', price: 4850, floor: 4, housekeepingStatus: 'inspected', propertyId: DEFAULT_PROPERTY_ID },
];

export const initialReservations = [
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
    propertyId: DEFAULT_PROPERTY_ID,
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
    propertyId: DEFAULT_PROPERTY_ID,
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
    propertyId: DEFAULT_PROPERTY_ID,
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
    propertyId: DEFAULT_PROPERTY_ID,
    charges: [
      { id: 'C1', description: 'Room Charge (Standard)', amount: 1800.00, date: '2026-07-11' }
    ]
  }
];

export const initialInventory = [
  { id: 'I1', name: 'Standard Soap 50g', category: 'Amenities', quantity: 14, unit: 'pcs', minLevel: 100, price: 4.5, propertyId: DEFAULT_PROPERTY_ID },
  { id: 'I2', name: 'Still Water 500ml', category: 'Food & Beverage', quantity: 48, unit: 'bottles', minLevel: 200, price: 12.0, propertyId: DEFAULT_PROPERTY_ID },
  { id: 'I3', name: 'Luxury Cotton Sheet', category: 'Linen', quantity: 120, unit: 'pcs', minLevel: 50, price: 350.0, propertyId: DEFAULT_PROPERTY_ID },
  { id: 'I4', name: 'Zambian House Coffee 250g', category: 'Food & Beverage', quantity: 18, unit: 'bags', minLevel: 40, price: 85.0, propertyId: DEFAULT_PROPERTY_ID },
  { id: 'I5', name: 'Multipurpose Sanitizer', category: 'Cleaning Supply', quantity: 60, unit: 'liters', minLevel: 30, price: 45.0, propertyId: DEFAULT_PROPERTY_ID }
];

export const initialStaff = [
  { id: 'S1', name: 'Mary Phiri', department: 'Housekeeping', position: 'Supervisor', salary: 4500, joinDate: '2024-03-12', email: 'mary.p@whitehouse.com', shift: 'Day', propertyId: DEFAULT_PROPERTY_ID },
  { id: 'S2', name: 'Chanda Kapwepwe', department: 'Front Office', position: 'Duty Manager', salary: 6800, joinDate: '2023-01-15', email: 'chanda.k@whitehouse.com', shift: 'Day', propertyId: DEFAULT_PROPERTY_ID },
  { id: 'S3', name: 'Michael Tembo', department: 'Maintenance', position: 'Lead Technician', salary: 5000, joinDate: '2024-05-20', email: 'michael.t@whitehouse.com', shift: 'Day', propertyId: DEFAULT_PROPERTY_ID },
  { id: 'S4', name: 'Evelyn Mwansa', department: 'Housekeeping', position: 'Attendant', salary: 3200, joinDate: '2025-02-10', email: 'evelyn.m@whitehouse.com', shift: 'Day', propertyId: DEFAULT_PROPERTY_ID },
  { id: 'S5', name: 'Brighton Zulu', department: 'Food & Beverage', position: 'Head Chef', salary: 7500, joinDate: '2022-11-01', email: 'brighton.z@whitehouse.com', shift: 'Day', propertyId: DEFAULT_PROPERTY_ID }
];

export const initialMaintenance = [
  { id: 'M1', roomNumber: '103', issue: 'Air Conditioner failure and noise', status: 'pending', priority: 'high', createdAt: '2026-07-11 10:20', propertyId: DEFAULT_PROPERTY_ID }
];

export const initialHousekeeping = [
  { id: 'H1', roomNumber: '202', type: 'Full Clean', status: 'pending', assignedTo: 'Evelyn Mwansa', updatedAt: '2026-07-11 11:00', propertyId: DEFAULT_PROPERTY_ID },
  { id: 'H2', roomNumber: '103', type: 'Touch Up', status: 'pending', assignedTo: 'Mary Phiri', updatedAt: '2026-07-11 11:30', propertyId: DEFAULT_PROPERTY_ID }
];

export const initialTransactions = [
  { id: 'T1', amount: 4850.00, type: 'income', category: 'Lodging', description: 'Mwansa Chibesa - Room bill', timestamp: '2026-07-11 14:00', propertyId: DEFAULT_PROPERTY_ID },
  { id: 'T2', amount: 3600.00, type: 'income', category: 'Lodging', description: 'Elizabeth Harrington - Partial deposit', timestamp: '2026-07-11 15:30', propertyId: DEFAULT_PROPERTY_ID },
  { id: 'T3', amount: 1500.00, type: 'expense', category: 'Supplies', description: 'Purchase of toilet amenities & soap stock', timestamp: '2026-07-11 16:15', propertyId: DEFAULT_PROPERTY_ID }
];

export const seedData: Record<string, any[]> = {
  rooms: initialRooms,
  reservations: initialReservations,
  inventory: initialInventory,
  staff: initialStaff,
  maintenance: initialMaintenance,
  housekeeping: initialHousekeeping,
  transactions: initialTransactions,
  notifications: [
    { id: '1', message: '🔔 Room 102 checked-in successfully (Mwansa Chibesa)', timestamp: '2026-07-11T18:00:00Z', propertyId: DEFAULT_PROPERTY_ID },
    { id: '2', message: '🔔 System ready. High-density Hospitality ERP fully synced.', timestamp: '2026-07-11T18:01:00Z', propertyId: DEFAULT_PROPERTY_ID },
    { id: '3', message: '🔔 Mosi Lager stock is running low in Restaurant Store (35 remaining)', timestamp: '2026-07-11T18:02:00Z', propertyId: DEFAULT_PROPERTY_ID }
  ],
  night_audit_history: [],
  audit_logs: []
};

export const inMemoryStore: Record<string, Record<string, any>> = {};
export let db: any = null;
export let useRealFirestore = false;

let firebaseConfig: any = null;
try {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
} catch (err) {
  console.warn("⚠️ [db.ts] Failed to load firebase-applet-config.json on backend:", err);
}

if (firebaseConfig) {
  try {
    let app;
    const existingApps = getApps();
    if (existingApps.length > 0) {
      app = existingApps[0];
    } else {
      app = initializeApp(firebaseConfig);
    }
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    useRealFirestore = true;
    console.log(`🔥 [db.ts] Connected to Firebase Firestore with Web SDK for database: ${firebaseConfig.firestoreDatabaseId}`);
  } catch (error) {
    console.warn("⚠️ [db.ts] Firebase Web SDK init warning. Falling back to memory store.", error);
    useRealFirestore = false;
  }
}

export async function saveDocument(col: string, id: string, docData: any) {
  // Ensure propertyId is set for any major collection
  if (!docData.propertyId) {
    docData.propertyId = DEFAULT_PROPERTY_ID;
  }

  // Recursive function to remove undefined values
  const sanitize = (data: any): any => {
    if (data === null || typeof data !== 'object') {
      return data;
    }
    if (Array.isArray(data)) {
      return data.map(sanitize);
    }
    const sanitized: any = {};
    for (const key in data) {
      if (data[key] !== undefined) {
        sanitized[key] = sanitize(data[key]);
      }
    }
    return sanitized;
  };

  const sanitizedDoc = sanitize(docData);

  if (!inMemoryStore[col]) inMemoryStore[col] = {};
  inMemoryStore[col][id] = sanitizedDoc;
  
  if (useRealFirestore && db) {
    try {
      const docRef = doc(db, col, id);
      await setDoc(docRef, sanitizedDoc, { merge: true });
    } catch (err) {
      console.error(`❌ Firestore saveDocument failed on ${col}/${id}:`, err);
    }
  }
}

export async function getDocument(col: string, id: string): Promise<any | null> {
  if (useRealFirestore && db) {
    try {
      const docRef = doc(db, col, id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data();
      }
    } catch (err) {
      console.error(`❌ Firestore getDocument failed on ${col}/${id}:`, err);
    }
  }
  return inMemoryStore[col]?.[id] || null;
}

export async function deleteDocument(col: string, id: string) {
  if (inMemoryStore[col]) {
    delete inMemoryStore[col][id];
  }
  if (useRealFirestore && db) {
    try {
      const docRef = doc(db, col, id);
      await deleteDoc(docRef);
    } catch (err) {
      console.error(`❌ Firestore deleteDocument failed on ${col}/${id}:`, err);
    }
  }
}

export async function getAllDocuments(col: string): Promise<any[]> {
  if (useRealFirestore && db) {
    try {
      const colRef = collection(db, col);
      const snapshot = await getDocs(colRef);
      const docs: any[] = [];
      snapshot.forEach(docSnap => {
        docs.push(docSnap.data());
      });
      if (docs.length > 0) return docs;
    } catch (err) {
      console.error(`❌ Firestore getAllDocuments failed on ${col}:`, err);
    }
  }
  return Object.values(inMemoryStore[col] || {});
}

export async function findRoomByNumber(roomNumber: string): Promise<any | null> {
  const roomsList = await getAllDocuments('rooms');
  return roomsList.find(r => r.number === roomNumber) || null;
}

export async function addNotification(message: string) {
  const id = `N-${Date.now()}`;
  const notif = { id, message, timestamp: new Date().toISOString(), propertyId: DEFAULT_PROPERTY_ID };
  await saveDocument('notifications', id, notif);
}

export async function seedDatabase() {
  // Always seed in-memory store
  for (const [col, items] of Object.entries(seedData)) {
    if (!inMemoryStore[col]) inMemoryStore[col] = {};
    for (const item of items) {
      const id = item.id || item.number || `seed-${Math.random()}`;
      inMemoryStore[col][id] = item;
    }
  }

  // Seed Firestore if empty
  if (useRealFirestore && db) {
    try {
      for (const [col, items] of Object.entries(seedData)) {
        const colRef = collection(db, col);
        const snapshot = await getDocs(colRef);
        if (snapshot.empty) {
          console.log(`🌱 Seeding Firestore collection "${col}" with enterprise templates...`);
          for (const item of items) {
            const id = item.id || item.number || `seed-${Math.random()}`;
            const docRef = doc(db, col, id);
            await setDoc(docRef, item);
          }
        }
      }
    } catch (err) {
      console.error("❌ Seeding Firestore failed:", err);
    }
  }
}

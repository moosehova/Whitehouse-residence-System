/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'manager' | 'reception' | 'housekeeping' | 'chef' | 'waiter' | 'accountant' | 'hr' | 'maintenance';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  branchId?: string;
}

export type RoomStatus = 'available' | 'occupied' | 'dirty' | 'maintenance' | 'reserved';
export type RoomType = 'single' | 'double' | 'suite' | 'deluxe' | 'executive';

export interface Room {
  id: string;
  number: string;
  type: RoomType;
  status: RoomStatus;
  price: number;
  floor: number;
  amenities: string[];
}

export type ReservationStatus = 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled' | 'no-show';

export interface Reservation {
  id: string;
  guestId: string;
  roomId: string;
  checkIn: string; // ISO String
  checkOut: string; // ISO String
  status: ReservationStatus;
  totalAmount: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  createdAt: string;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  idType: string;
  idNumber: string;
  loyaltyPoints: number;
  blacklist?: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minLevel: number;
  price: number;
}

export interface RestaurantOrder {
  id: string;
  tableNumber: string;
  items: OrderItem[];
  status: 'pending' | 'preparing' | 'served' | 'paid' | 'cancelled';
  total: number;
  timestamp: string;
  roomCharge?: string; // Room ID if posted to room
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface StaffMember {
  id: string;
  name: string;
  department: string;
  position: string;
  salary: number;
  joinDate: string;
  email: string;
}

export interface FinancialTransaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  timestamp: string;
}

export interface MaintenanceRequest {
  id: string;
  roomId: string;
  issue: string;
  status: 'pending' | 'in-progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  assignedTo?: string;
}

export interface AIInsight {
  id: string;
  type: 'revenue_forecast' | 'occupancy_prediction' | 'inventory_warning';
  data: any;
  timestamp: string;
}

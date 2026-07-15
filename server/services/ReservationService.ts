import { saveDocument, getDocument } from '../db';
import { EventBus } from './EventBus';
import { AuditTrailService } from './AuditTrailService';

export class ReservationService {
  static async createReservation(reservation: any, operator = 'System') {
    const before = null;
    await saveDocument('reservations', reservation.id, reservation);

    await AuditTrailService.log({
      user: operator,
      action: 'ReservationCreated',
      module: 'Reservations',
      before,
      after: reservation
    });

    await EventBus.publish('ReservationCreated', { reservation });
    return reservation;
  }

  static async checkIn(id: string, operator = 'FrontOffice') {
    const resv = await getDocument('reservations', id);
    if (!resv) throw new Error('Reservation not found');
    
    // Idempotency check: if already checked in or active VIP, skip redundant operations
    if (resv.status === 'checked-in' || (resv.status === 'vip' && resv.actualCheckIn)) {
      return resv;
    }

    const before = { ...resv };
    resv.status = resv.status === 'vip' ? 'vip' : 'checked-in';
    resv.actualCheckIn = new Date().toISOString();
    await saveDocument('reservations', id, resv);

    await AuditTrailService.log({
      user: operator,
      action: 'GuestCheckedIn',
      module: 'Reservations',
      before,
      after: resv
    });

    await EventBus.publish('GuestCheckedIn', { reservationId: id, roomNumber: resv.roomNumber });
    return resv;
  }

  static async checkOut(id: string, operator = 'FrontOffice') {
    const resv = await getDocument('reservations', id);
    if (!resv) throw new Error('Reservation not found');

    // Idempotency check: if already checked out, skip redundant operations
    if (resv.status === 'checked-out') {
      return resv;
    }

    const before = { ...resv };
    resv.status = 'checked-out';
    resv.actualCheckOut = new Date().toISOString();
    await saveDocument('reservations', id, resv);

    await AuditTrailService.log({
      user: operator,
      action: 'GuestCheckedOut',
      module: 'Reservations',
      before,
      after: resv
    });

    await EventBus.publish('GuestCheckedOut', { reservationId: id, roomNumber: resv.roomNumber });
    return resv;
  }

  static async updateStatus(id: string, status: string, operator = 'FrontOffice') {
    const resv = await getDocument('reservations', id);
    if (!resv) throw new Error('Reservation not found');
    const before = { ...resv };

    resv.status = status;
    await saveDocument('reservations', id, resv);

    await AuditTrailService.log({
      user: operator,
      action: 'ReservationStatusUpdated',
      module: 'Reservations',
      before,
      after: resv
    });

    return resv;
  }

  static async settleBalance(id: string, amount: number, operator = 'FrontOffice') {
    const resv = await getDocument('reservations', id);
    if (!resv) throw new Error('Reservation not found');
    const before = { ...resv };

    resv.depositPaid = (resv.depositPaid || 0) + amount;
    resv.balanceOutstanding = Math.max(0, (resv.totalAmount || 0) - resv.depositPaid);
    resv.paymentStatus = resv.balanceOutstanding === 0 ? 'paid' : 'deposit';

    await saveDocument('reservations', id, resv);

    await AuditTrailService.log({
      user: operator,
      action: 'PaymentReceived',
      module: 'Finance',
      before,
      after: resv
    });

    await EventBus.publish('PaymentReceived', { reservationId: id, amount, balanceOutstanding: resv.balanceOutstanding });
    return resv;
  }
}

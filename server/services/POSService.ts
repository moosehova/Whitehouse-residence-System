import { saveDocument, getAllDocuments, addNotification } from '../db';
import { AuditTrailService } from './AuditTrailService';
import { EventBus } from './EventBus';

export class POSService {
  static async postOrder(roomNumber: string, amount: number, description: string, operator = 'RestaurantPOS') {
    const reservationsList = await getAllDocuments('reservations');
    const activeRes = reservationsList.find(r => r.roomNumber === roomNumber && (r.status === 'checked-in' || r.status === 'vip'));
    if (!activeRes) throw new Error(`No active checked-in guest found in Room ${roomNumber} to post charge to.`);
    const before = { ...activeRes };

    activeRes.totalAmount += amount;
    activeRes.balanceOutstanding += amount;
    if (!activeRes.charges) activeRes.charges = [];

    const chargeItem = {
      id: `CH-${Date.now()}`,
      description,
      amount,
      date: new Date().toISOString().split('T')[0]
    };
    activeRes.charges.push(chargeItem);
    await saveDocument('reservations', activeRes.id, activeRes);

    await AuditTrailService.log({
      user: operator,
      action: 'POSOrderPosted',
      module: 'POS',
      before,
      after: activeRes
    });

    await EventBus.publish('POSOrderPosted', { roomNumber, amount, description });
    await addNotification(`🍽️ Event: POS order posted K${amount} to Room ${roomNumber} - ${description}`);
    return activeRes;
  }
}

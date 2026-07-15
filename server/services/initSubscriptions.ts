import { EventBus } from './EventBus';
import { saveDocument, getDocument, findRoomByNumber, addNotification } from '../db';

export function initSubscriptions() {
  // When guest checks out, automatically transition room and launch housekeeping task
  EventBus.subscribe('GuestCheckedOut', async (payload) => {
    const { roomNumber } = payload;
    const room = await findRoomByNumber(roomNumber);
    if (room) {
      room.status = 'dirty';
      room.housekeepingStatus = 'dirty';
      await saveDocument('rooms', room.id, room);
    }

    const taskId = `H-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTask = {
      id: taskId,
      roomNumber,
      type: 'Full Clean',
      status: 'pending',
      assignedTo: 'Unassigned',
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    await saveDocument('housekeeping', taskId, newTask);
    await addNotification(`🧹 Automated: Guest checked out. Housekeeping task ${taskId} launched for Room ${roomNumber}.`);
    console.log(`🧹 [EventBus Sub] Auto-created Housekeeping task ${taskId} for Room ${roomNumber}`);
  });

  EventBus.subscribe('GuestCheckedIn', async (payload) => {
    const { roomNumber, reservationId } = payload;
    const room = await findRoomByNumber(roomNumber);
    if (room) {
      room.status = 'occupied';
      await saveDocument('rooms', room.id, room);
    }
    const resv = await getDocument('reservations', reservationId);
    const guestName = resv ? resv.guestName : 'Guest';
    await addNotification(`🛎️ Event: Guest ${guestName} checked in to Room ${roomNumber}. Room status updated to Occupied.`);
  });

  EventBus.subscribe('RoomMarkedDirty', async (payload) => {
    const { roomNumber } = payload;
    const room = await findRoomByNumber(roomNumber);
    if (room) {
      room.housekeepingStatus = 'dirty';
      await saveDocument('rooms', room.id, room);
    }
    await addNotification(`🧹 Room Alert: Room ${roomNumber} marked as DIRTY.`);
  });

  EventBus.subscribe('ReservationCreated', async (payload) => {
    const { reservation } = payload;
    await saveDocument('reservations', reservation.id, reservation);
    await addNotification(`🛎️ Event: New Reservation ${reservation.id} created for ${reservation.guestName}.`);
    console.log(`🛎️ [EventBus Sub] Reservation ${reservation.id} saved to Firestore.`);
  });

  EventBus.subscribe('PaymentReceived', async (payload) => {
    const { reservationId, amount } = payload;
    const resv = await getDocument('reservations', reservationId);
    const guestName = resv ? resv.guestName : 'Guest';
    
    const txId = `TX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTx = {
      id: txId,
      amount,
      type: 'income',
      category: 'Lodging',
      description: `${guestName} - Payment Recv`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    await saveDocument('transactions', txId, newTx);
    await addNotification(`💰 Event: Payment Received K${amount} from ${guestName}. Outstanding Balance updated.`);
    console.log(`💰 [EventBus Sub] Payment of K${amount} received for Reservation ${reservationId}. Transaction ${txId} created.`);
  });

  EventBus.subscribe('POSOrderPosted', async (payload) => {
    const { roomNumber, amount, description } = payload;
    const txId = `TX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTx = {
      id: txId,
      amount,
      type: 'income',
      category: 'Restaurant',
      description: `Room ${roomNumber} - ${description}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    await saveDocument('transactions', txId, newTx);
    await addNotification(`🍽️ Event: K${amount} charged to Room ${roomNumber} for ${description}.`);
  });

  console.log("⚙️ [initSubscriptions] Domain Service subscriptions successfully wired to EventBus.");
}

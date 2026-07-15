import { saveDocument, getDocument, findRoomByNumber } from '../db';
import { AuditTrailService } from './AuditTrailService';
import { EventBus } from './EventBus';

export class RoomService {
  static async updateRoom(id: string, updates: any, operator = 'System') {
    const room = await getDocument('rooms', id);
    if (!room) throw new Error('Room not found');
    const before = { ...room };

    const updated = { ...room, ...updates };
    await saveDocument('rooms', id, updated);

    await AuditTrailService.log({
      user: operator,
      action: 'RoomUpdated',
      module: 'Rooms',
      before,
      after: updated
    });

    return updated;
  }

  static async markDirty(roomNumber: string, operator = 'Housekeeping') {
    const room = await findRoomByNumber(roomNumber);
    if (room) {
      const before = { ...room };
      room.housekeepingStatus = 'dirty';
      room.status = 'dirty';
      await saveDocument('rooms', room.id, room);

      await AuditTrailService.log({
        user: operator,
        action: 'RoomMarkedDirty',
        module: 'Rooms',
        before,
        after: room
      });

      await EventBus.publish('RoomMarkedDirty', { roomNumber });
    }
  }
}

import { saveDocument, getDocument, findRoomByNumber, addNotification } from '../db';
import { AuditTrailService } from './AuditTrailService';
import { EventBus } from './EventBus';

export class HousekeepingService {
  static async startCleaning(taskId: string, attendantName: string, operator = 'Housekeeping') {
    const task = await getDocument('housekeeping', taskId);
    if (!task) throw new Error('Housekeeping task not found');
    const before = { ...task };

    task.status = 'cleaning';
    task.assignedTo = attendantName;
    task.updatedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    await saveDocument('housekeeping', taskId, task);

    const room = await findRoomByNumber(task.roomNumber);
    if (room) {
      room.housekeepingStatus = 'cleaning';
      await saveDocument('rooms', room.id, room);
    }

    await AuditTrailService.log({
      user: operator,
      action: 'HousekeepingStarted',
      module: 'Housekeeping',
      before,
      after: task
    });

    await EventBus.publish('HousekeepingStarted', { taskId, attendantName });
    return task;
  }

  static async passInspection(taskId: string, operator = 'Supervisor') {
    const task = await getDocument('housekeeping', taskId);
    if (!task) throw new Error('Housekeeping task not found');
    const before = { ...task };

    task.status = 'ready';
    task.updatedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    await saveDocument('housekeeping', taskId, task);

    const room = await findRoomByNumber(task.roomNumber);
    if (room) {
      room.status = 'available';
      room.housekeepingStatus = 'ready';
      await saveDocument('rooms', room.id, room);
    }

    await AuditTrailService.log({
      user: operator,
      action: 'RoomInspectionPassed',
      module: 'Housekeeping',
      before,
      after: task
    });

    await EventBus.publish('RoomInspectionPassed', { taskId });
    await addNotification(`🧹 Event: Room ${room?.number || 'unknown'} passed inspection standard. Room is VACANT READY.`);
    return task;
  }
}

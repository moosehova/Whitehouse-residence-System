import { saveDocument, getDocument, findRoomByNumber, addNotification } from '../db';
import { AuditTrailService } from './AuditTrailService';
import { EventBus } from './EventBus';

export class MaintenanceService {
  static async reportIssue(roomNumber: string, issue: string, priority: string, operator = 'Facilities') {
    const reqId = `MT-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReq = {
      id: reqId,
      roomNumber,
      issue,
      status: 'pending',
      priority,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    await saveDocument('maintenance', reqId, newReq);

    const room = await findRoomByNumber(roomNumber);
    if (room) {
      room.status = 'maintenance';
      await saveDocument('rooms', room.id, room);
    }

    await AuditTrailService.log({
      user: operator,
      action: 'MaintenanceReported',
      module: 'Maintenance',
      before: null,
      after: newReq
    });

    await EventBus.publish('MaintenanceReported', { roomNumber, issue, priority });
    await addNotification(`🔧 Event: Facilities reported maintenance request for Room ${roomNumber}. Room marked Out Of Order.`);
    return newReq;
  }

  static async resolveIssue(requestId: string, operator = 'Technician') {
    const reqObj = await getDocument('maintenance', requestId);
    if (!reqObj) throw new Error('Maintenance request not found');
    const before = { ...reqObj };

    reqObj.status = 'resolved';
    await saveDocument('maintenance', requestId, reqObj);

    const room = await findRoomByNumber(reqObj.roomNumber);
    if (room) {
      room.status = 'available';
      room.housekeepingStatus = 'dirty';
      await saveDocument('rooms', room.id, room);
    }

    await AuditTrailService.log({
      user: operator,
      action: 'MaintenanceResolved',
      module: 'Maintenance',
      before,
      after: reqObj
    });

    await EventBus.publish('MaintenanceResolved', { requestId });
    await addNotification(`✅ Event: Facilities resolved maintenance on Room ${reqObj.roomNumber}. Room set to dirty for clean.`);
    return reqObj;
  }
}

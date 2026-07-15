import { saveDocument, getDocument, addNotification } from '../db';
import { AuditTrailService } from './AuditTrailService';
import { EventBus } from './EventBus';

export class InventoryService {
  static async consumeStock(itemId: string, amount: number, operator = 'Inventory') {
    const item = await getDocument('inventory', itemId);
    if (!item) throw new Error('Inventory item not found');
    const before = { ...item };

    item.quantity -= amount;
    await saveDocument('inventory', itemId, item);

    await AuditTrailService.log({
      user: operator,
      action: 'InventoryConsumed',
      module: 'Inventory',
      before,
      after: item
    });

    await EventBus.publish('InventoryConsumed', { itemId, amount });

    if (item.quantity < item.minLevel) {
      await addNotification(`⚠️ Event: Inventory item "${item.name}" stock level below minimum threshold.`);
    }

    return item;
  }
}

import { addNotification } from '../db';

export type EventCallback = (payload: any) => Promise<void> | void;

export class EventBus {
  private static subscribers: Record<string, EventCallback[]> = {};

  static subscribe(eventType: string, callback: EventCallback) {
    if (!this.subscribers[eventType]) {
      this.subscribers[eventType] = [];
    }
    this.subscribers[eventType].push(callback);
    console.log(`📡 [EventBus] Subscribed to event: ${eventType}`);
  }

  static async publish(eventType: string, payload: any) {
    console.log(`📡 [EventBus] Publishing event [${eventType}] with payload:`, payload);

    const callbacks = this.subscribers[eventType] || [];
    for (const callback of callbacks) {
      try {
        await callback(payload);
      } catch (err) {
        console.error(`❌ [EventBus] Handler error on event [${eventType}]:`, err);
      }
    }
  }
}

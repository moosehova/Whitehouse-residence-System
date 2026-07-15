import { ErrorService } from './ErrorService';

export type ServiceStatus = 'online' | 'degraded' | 'offline';

export interface SystemHealth {
  api: ServiceStatus;
  firestore: ServiceStatus;
  storage: ServiceStatus;
  pos: ServiceStatus;
  printing: ServiceStatus;
  payroll: ServiceStatus;
  internet: ServiceStatus;
  lastSync: string | null;
}

class GlobalConnectionManager {
  private health: SystemHealth = {
    api: 'online',
    firestore: 'online',
    storage: 'online',
    pos: 'online',
    printing: 'online',
    payroll: 'online',
    internet: navigator.onLine ? 'online' : 'offline',
    lastSync: new Date().toISOString()
  };

  private listeners: ((health: SystemHealth) => void)[] = [];
  private syncQueue: any[] = [];
  private isSyncing = false;

  constructor() {
    window.addEventListener('online', () => this.updateStatus('internet', 'online'));
    window.addEventListener('offline', () => this.updateStatus('internet', 'offline'));
    
    // Start periodic health checks
    setInterval(() => this.checkApiHealth(), 30000);
    setInterval(() => this.processSyncQueue(), 15000);
  }

  updateStatus(service: keyof SystemHealth, status: ServiceStatus) {
    if (this.health[service] !== status) {
      this.health = { ...this.health, [service]: status };
      
      if (status === 'offline') {
        ErrorService.report('network', 'medium', `${service} is currently offline. The system will continue to work locally and sync when reconnected.`);
      } else if (status === 'online' && service !== 'lastSync') {
        this.health.lastSync = new Date().toISOString();
        ErrorService.report('network', 'low', `${service} connection restored.`);
        this.processSyncQueue();
      }
      
      this.notifyListeners();
    }
  }

  getHealth() {
    return this.health;
  }

  subscribe(listener: (health: SystemHealth) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(l => l(this.health));
  }

  private async checkApiHealth() {
    if (this.health.internet === 'offline') return;
    try {
      const res = await fetch('/api/health', { 
        method: 'GET',
        headers: { 'Cache-Control': 'no-cache' }
      });
      if (res.ok) {
        this.updateStatus('api', 'online');
      } else {
        this.updateStatus('api', 'degraded');
      }
    } catch (e) {
      this.updateStatus('api', 'offline');
    }
  }

  queueForSync(operation: any) {
    this.syncQueue.push(operation);
    // Try to save locally
    try {
      localStorage.setItem('erp_sync_queue', JSON.stringify(this.syncQueue));
    } catch (e) {
      // Ignore quota exceeded
    }
    
    // Attempt sync
    this.processSyncQueue();
  }

  private async processSyncQueue() {
    if (this.syncQueue.length === 0 || this.isSyncing) return;
    if (this.health.api === "offline" || this.health.internet === "offline") return;
    
    this.isSyncing = true;
    try {
      const queue = [...this.syncQueue];
      this.syncQueue = [];
      for (const op of queue) {
        try {
          await fetch(op.url, {
            method: op.method,
            headers: op.headers,
            body: op.body
          });
        } catch (e) {
          this.syncQueue.push(op);
        }
      }
      if (this.syncQueue.length === 0) {
        localStorage.removeItem("erp_sync_queue");
      } else {
        localStorage.setItem("erp_sync_queue", JSON.stringify(this.syncQueue));
      }
      this.health.lastSync = new Date().toISOString();
      this.notifyListeners();
    } finally {
      this.isSyncing = false;
    }
  }
}

export const ConnectionManager = new GlobalConnectionManager();

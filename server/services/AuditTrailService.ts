import { saveDocument } from '../db';

export interface AuditRecord {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  before: any;
  after: any;
  propertyId?: string;
  device?: string;
  ip?: string;
}

export class AuditTrailService {
  static async log(record: Omit<AuditRecord, 'id' | 'timestamp'>) {
    const id = `AUD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullRecord: AuditRecord = {
      ...record,
      id,
      timestamp: new Date().toISOString()
    };
    await saveDocument('audit_logs', id, fullRecord);
    console.log(`🔐 [AuditTrail] Logged action "${record.action}" in module "${record.module}"`);
  }
}

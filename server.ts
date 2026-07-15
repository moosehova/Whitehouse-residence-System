import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

import {
  db,
  useRealFirestore,
  seedDatabase,
  getAllDocuments,
  getDocument,
  saveDocument,
  DEFAULT_PROPERTY_ID,
  addNotification
} from './server/db';

import { ReservationService } from './server/services/ReservationService';
import { RoomService } from './server/services/RoomService';
import { HousekeepingService } from './server/services/HousekeepingService';
import { MaintenanceService } from './server/services/MaintenanceService';
import { POSService } from './server/services/POSService';
import { FinanceService } from './server/services/FinanceService';
import { InventoryService } from './server/services/InventoryService';
import { EventBus } from './server/services/EventBus';
import { initSubscriptions } from './server/services/initSubscriptions';
import { AuditTrailService } from './server/services/AuditTrailService';
import * as DemoService from './server/services/DemoService';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Bootstrap initial enterprise dataset
  await seedDatabase();

  // Wire event handlers to EventBus
  initSubscriptions();

  // Gemini API Initialization
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // REST API Domain Endpoints
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'White House Lodge ERP API',
      database: useRealFirestore ? 'Firestore (Durable)' : 'In-Memory (Local Dev Fallback)',
      propertyId: DEFAULT_PROPERTY_ID
    });
  });

  // 0. Demo Mode
  app.post('/api/demo/load', async (req, res) => {
    try {
      await DemoService.loadDemoData();
      res.json({ success: true, message: 'Demo data loaded' });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load demo data' });
    }
  });

  // 1. Rooms
  app.get('/api/rooms', async (req, res) => {
    try {
      const data = await getAllDocuments('rooms');
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch rooms' });
    }
  });

  app.put('/api/rooms/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await RoomService.updateRoom(id, req.body, req.headers['x-user-role'] as string || 'admin');
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update room' });
    }
  });

  // 2. Reservations
  app.get('/api/reservations', async (req, res) => {
    try {
      const data = await getAllDocuments('reservations');
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch reservations' });
    }
  });

  app.post('/api/reservations', async (req, res) => {
    try {
      const operator = req.headers['x-user-role'] as string || 'reception';
      const created = await ReservationService.createReservation(req.body, operator);
      res.status(201).json(created);
    } catch (err) {
      res.status(500).json({ error: 'Failed to create reservation' });
    }
  });

  app.put('/api/reservations/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const operator = req.headers['x-user-role'] as string || 'reception';
      const { status, depositPaid, balanceOutstanding, paymentStatus } = req.body;

      let updated;
      const bodyKeys = Object.keys(req.body);
      const isPaymentUpdate = bodyKeys.includes('depositPaid') || bodyKeys.includes('paymentStatus') || (bodyKeys.includes('balanceOutstanding') && !bodyKeys.includes('checkOutDate'));
      
      if (isPaymentUpdate) {
        const reservation = await getDocument('reservations', id);
        if (!reservation) return res.status(404).json({ error: 'Reservation not found' });

        const originalPaid = reservation.depositPaid || 0;
        const newPaid = depositPaid !== undefined ? depositPaid : originalPaid;
        const paidDifference = newPaid - originalPaid;

        if (paidDifference > 0) {
          updated = await ReservationService.settleBalance(id, paidDifference, operator);
        } else {
          reservation.depositPaid = newPaid;
          reservation.balanceOutstanding = balanceOutstanding !== undefined ? balanceOutstanding : reservation.balanceOutstanding;
          reservation.paymentStatus = paymentStatus !== undefined ? paymentStatus : reservation.paymentStatus;
          await saveDocument('reservations', id, reservation);
          updated = reservation;
        }
      } else if (bodyKeys.length === 1 && bodyKeys.includes('status')) {
        updated = await ReservationService.updateStatus(id, status, operator);
      } else {
        const reservation = await getDocument('reservations', id);
        if (!reservation) return res.status(404).json({ error: 'Reservation not found' });
        const before = { ...reservation };
        
        Object.assign(reservation, req.body);
        await saveDocument('reservations', id, reservation);
        
        await AuditTrailService.log({
          user: operator,
          action: 'ReservationModified',
          module: 'Reservations',
          before,
          after: reservation
        });
        updated = reservation;
      }
      res.json(updated);
    } catch (err) {
      console.error('❌ Failed updating reservation:', err);
      res.status(500).json({ error: 'Failed to update reservation' });
    }
  });

  app.post('/api/reservations/:id/payment', async (req, res) => {
    try {
      const { id } = req.params;
      const { amount } = req.body;
      const operator = req.headers['x-user-role'] as string || 'reception';
      const updated = await ReservationService.settleBalance(id, amount, operator);
      res.json(updated);
    } catch (err: any) {
      console.error('❌ Settle balance failed:', err);
      res.status(500).json({ error: err.message || 'Failed to process payment' });
    }
  });

  // 3. Inventory
  app.get('/api/inventory', async (req, res) => {
    try {
      const data = await getAllDocuments('inventory');
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch inventory' });
    }
  });

  app.put('/api/inventory/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const item = await getDocument('inventory', id);
      if (!item) return res.status(404).json({ error: 'Inventory item not found' });
      const updated = { ...item, ...req.body };
      await saveDocument('inventory', id, updated);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update inventory' });
    }
  });

  // 4. Staff
  app.get('/api/staff', async (req, res) => {
    try {
      const data = await getAllDocuments('staff');
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch staff' });
    }
  });

  app.post('/api/staff', async (req, res) => {
    try {
      const member = req.body;
      const id = member.id || `S${Math.floor(10 + Math.random() * 90)}`;
      const newMember = {
        ...member,
        id,
        joinDate: member.joinDate || new Date().toISOString().split('T')[0]
      };
      await saveDocument('staff', id, newMember);
      res.status(201).json(newMember);
    } catch (err) {
      res.status(500).json({ error: 'Failed to create staff member' });
    }
  });

  app.put('/api/staff/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const member = await getDocument('staff', id);
      if (!member) return res.status(404).json({ error: 'Staff member not found' });
      const updated = { ...member, ...req.body };
      await saveDocument('staff', id, updated);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update staff' });
    }
  });

  // 5. Finance Transactions
  app.get('/api/transactions', async (req, res) => {
    try {
      const data = await getAllDocuments('transactions');
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  });

  app.post('/api/transactions', async (req, res) => {
    try {
      const tx = req.body;
      const id = tx.id || `TX-${Math.floor(1000 + Math.random() * 9000)}`;
      const newTx = {
        ...tx,
        id,
        timestamp: tx.timestamp || new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      await saveDocument('transactions', id, newTx);
      res.status(201).json(newTx);
    } catch (err) {
      res.status(500).json({ error: 'Failed to post transaction' });
    }
  });

  // 6. Maintenance
  app.get('/api/maintenance', async (req, res) => {
    try {
      const data = await getAllDocuments('maintenance');
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch maintenance requests' });
    }
  });

  app.post('/api/maintenance', async (req, res) => {
    try {
      const reqData = req.body;
      const id = reqData.id || `MT-${Math.floor(1000 + Math.random() * 9000)}`;
      const newReq = {
        ...reqData,
        id,
        createdAt: reqData.createdAt || new Date().toISOString().replace('T', ' ').substring(0, 16)
      };
      await saveDocument('maintenance', id, newReq);
      res.status(201).json(newReq);
    } catch (err) {
      res.status(500).json({ error: 'Failed to create maintenance request' });
    }
  });

  app.put('/api/maintenance/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const operator = req.headers['x-user-role'] as string || 'maintenance';
      const updated = await MaintenanceService.resolveIssue(id, operator);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update maintenance' });
    }
  });

  // 7. Housekeeping
  app.get('/api/housekeeping', async (req, res) => {
    try {
      const data = await getAllDocuments('housekeeping');
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch housekeeping tasks' });
    }
  });

  app.put('/api/housekeeping/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const operator = req.headers['x-user-role'] as string || 'housekeeping';
      const { status, assignedTo } = req.body;
      
      let updated;
      if (status === 'cleaning') {
        updated = await HousekeepingService.startCleaning(id, assignedTo || 'Unassigned', operator);
      } else if (status === 'ready') {
        updated = await HousekeepingService.passInspection(id, operator);
      } else {
        const task = await getDocument('housekeeping', id);
        updated = { ...task, ...req.body };
        await saveDocument('housekeeping', id, updated);
      }
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update housekeeping' });
    }
  });

  // 8. Notifications
  app.get('/api/notifications', async (req, res) => {
    try {
      const data = await getAllDocuments('notifications');
      const sorted = data.sort((a, b) => b.timestamp ? b.timestamp.localeCompare(a.timestamp) : 0);
      res.json(sorted.map(n => n.message || n));
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  });

  app.post('/api/notifications', async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }
      await addNotification(message);
      res.json({ success: true });
    } catch (err) {
      console.error('❌ Failed to add notification:', err);
      res.status(500).json({ error: 'Failed to add notification' });
    }
  });

  // 9. Night Audit History
  app.get('/api/night-audit-history', async (req, res) => {
    try {
      const data = await getAllDocuments('night_audit_history');
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch night audit history' });
    }
  });

  // 10. Audit Logs (New route for compliance review)
  app.get('/api/audit-logs', async (req, res) => {
    try {
      const data = await getAllDocuments('audit_logs');
      const sorted = data.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
      res.json(sorted);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch audit trail logs' });
    }
  });

  // 11. Documents
  app.get("/api/documents", async (req, res) => {
    try {
      const data = await getAllDocuments("documents");
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.post("/api/documents", async (req, res) => {
    try {
      const doc = req.body;
      const id = doc.id || `DOC-${Math.floor(1000 + Math.random() * 9000)}`;
      const newDoc = {
        ...doc,
        id,
        documentNumber: doc.documentNumber || `DOC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 99999)).padStart(5, "0")}`,
        dateGenerated: doc.dateGenerated || new Date().toISOString().replace("T", " ").substring(0, 19)
      };
      await saveDocument("documents", id, newDoc);
      await addNotification(`New ${newDoc.type} generated: ${newDoc.documentNumber}`);
      res.status(201).json(newDoc);
    } catch (err) {
      res.status(500).json({ error: "Failed to save document" });
    }
  });

  // 12. Quotations
  app.get("/api/quotations", async (req, res) => {
    try {
      const data = await getAllDocuments("quotations");
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch quotations" });
    }
  });

  app.post("/api/quotations", async (req, res) => {
    try {
      const quo = req.body;
      const id = quo.id || `QUO-${Math.floor(1000 + Math.random() * 9000)}`;
      const newQuo = {
        ...quo,
        id,
        quotationNumber: quo.quotationNumber || `QUO-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 99999)).padStart(5, "0")}`,
        date: quo.date || new Date().toISOString().replace("T", " ").substring(0, 19)
      };
      await saveDocument("quotations", id, newQuo);
      res.status(201).json(newQuo);
    } catch (err) {
      res.status(500).json({ error: "Failed to save quotation" });
    }
  });

  // REST-to-Event Bridge / Event Bus Dispatcher
  app.post('/api/events', async (req, res) => {
    const { type, payload } = req.body;
    const operator = req.headers['x-user-role'] as string || 'System';

    try {
      switch (type) {
        case 'GuestCheckedIn': {
          await ReservationService.checkIn(payload.reservationId, operator);
          break;
        }
        case 'GuestCheckedOut': {
          await ReservationService.checkOut(payload.reservationId, operator);
          break;
        }
        case 'RoomMarkedDirty': {
          await RoomService.markDirty(payload.roomNumber, operator);
          break;
        }
        case 'HousekeepingStarted': {
          await HousekeepingService.startCleaning(payload.taskId, payload.attendantName, operator);
          break;
        }
        case 'RoomInspectionPassed': {
          await HousekeepingService.passInspection(payload.taskId, operator);
          break;
        }
        case 'MaintenanceReported': {
          await MaintenanceService.reportIssue(payload.roomNumber, payload.issue, payload.priority, operator);
          break;
        }
        case 'MaintenanceResolved': {
          await MaintenanceService.resolveIssue(payload.requestId, operator);
          break;
        }
        case 'POSOrderPosted': {
          await POSService.postOrder(payload.roomNumber, payload.amount, payload.description, operator);
          break;
        }
        case 'InventoryConsumed': {
          await InventoryService.consumeStock(payload.itemId, payload.amount, operator);
          break;
        }
        case 'NightAuditCompleted': {
          await FinanceService.runNightAudit(payload.completedBy, payload.businessDate, operator);
          break;
        }
        default: {
          await EventBus.publish(type, payload);
        }
      }
      res.json({ success: true });
    } catch (err: any) {
      console.error(`❌ Event dispatch error [${type}]:`, err);
      res.status(500).json({ error: err.message || 'Failed to dispatch business event' });
    }
  });

  // AI Insights Endpoint
  app.post('/api/ai/insights', async (req, res) => {
    try {
      if (!ai) {
        return res.status(503).json({ error: 'AI Insights are currently unavailable. Please add a Gemini API key.' });
      }
      const { prompt, context } = req.body;
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          `Act as an Enterprise Hotel ERP AI Assistant for White House Lodge.
           Based on the following data context, provide strategic insights: ${JSON.stringify(context)}.
           Prompt: ${prompt}`,
        ],
      });
      res.json({ insight: result.text });
    } catch (error) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: 'Failed to generate AI insight' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 White House Lodge Enterprise ERP server started on port ${PORT}`);
  });
}

startServer();

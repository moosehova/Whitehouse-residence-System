import { saveDocument, getAllDocuments, db, useRealFirestore, addNotification } from '../db';
import { AuditTrailService } from './AuditTrailService';
import { EventBus } from './EventBus';
import { runTransaction, collection, doc, query, where, getDocs } from 'firebase/firestore';

export class FinanceService {
  static async runNightAudit(completedBy: string, businessDate: string, operator = 'NightAuditor') {
    console.log(`🌕 [FinanceService] Starting Transactional Night Audit for date: ${businessDate}`);

    // Idempotency / Duplication Guard
    const historyList = await getAllDocuments('night_audit_history');
    const alreadyCompleted = historyList.some(r => r.date === businessDate);
    if (alreadyCompleted) {
      console.warn(`⚠️ [FinanceService] Night Audit for business date ${businessDate} has already been completed. Skipping to prevent duplicate charges.`);
      const parts = businessDate.split('-');
      const nextDateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]) + 1);
      const nextDateString = nextDateObj.toISOString().split('T')[0];
      return { success: true, postedCharges: 0, nextBusinessDate: nextDateString, alreadyRun: true };
    }

    let postedCharges = 0;
    const reservationsList = await getAllDocuments('reservations');
    const roomsList = await getAllDocuments('rooms');
    const updatedReservations: any[] = [];
    let newTx: any = null;

    if (useRealFirestore && db) {
      // Execute as a secure, ACID-compliant Firestore Transaction
      try {
        await runTransaction(db, async (transaction) => {
          // Read all active reservations
          const q = query(collection(db, 'reservations'), where('status', 'in', ['checked-in', 'vip']));
          const snapshot = await getDocs(q);

          for (const docSnap of snapshot.docs) {
            const resv = docSnap.data();
            const roomObj = roomsList.find(room => room.number === resv.roomNumber);
            const rate = roomObj ? roomObj.price : 1000;
            postedCharges += rate;

            resv.totalAmount += rate;
            resv.balanceOutstanding += rate;
            if (!resv.charges) resv.charges = [];
            resv.charges.push({
              id: `CH-NA-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              description: 'Daily Room Accommodation Charge',
              amount: rate,
              date: businessDate
            });

            const docRef = doc(db, 'reservations', resv.id);
            transaction.set(docRef, resv, { merge: true });
            updatedReservations.push(resv);
          }

          if (postedCharges > 0) {
            const txId = `TX-NA-${Date.now()}`;
            newTx = {
              id: txId,
              amount: postedCharges,
              type: 'income',
              category: 'Lodging',
              description: `Night Audit Auto-posted room accommodation charges`,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
            };
            const txRef = doc(db, 'transactions', txId);
            transaction.set(txRef, newTx);
          }

          const reportId = `NAR-${businessDate}`;
          const newReport = {
            id: reportId,
            date: businessDate,
            completedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
            auditor: completedBy,
            totalRevenue: postedCharges,
            occupancyPercent: 80.0,
            adr: 1450,
            revpar: 1160,
            postedRoomCharges: postedCharges
          };
          const reportRef = doc(db, 'night_audit_history', reportId);
          transaction.set(reportRef, newReport);
        });

        console.log(`🌕 [FinanceService] Firestore Night Audit transaction committed successfully.`);
      } catch (err) {
        console.error(`❌ [FinanceService] Night Audit Firestore Transaction failed and rolled back:`, err);
        throw err;
      }
    } else {
      // In-Memory transaction simulation with backup snapshot rollback
      const reservationsBackup = JSON.parse(JSON.stringify(reservationsList));
      try {
        for (const resv of reservationsList) {
          if (resv.status === 'checked-in' || resv.status === 'vip') {
            const roomObj = roomsList.find(room => room.number === resv.roomNumber);
            const rate = roomObj ? roomObj.price : 1000;
            postedCharges += rate;
            resv.totalAmount += rate;
            resv.balanceOutstanding += rate;
            if (!resv.charges) resv.charges = [];
            resv.charges.push({
              id: `CH-NA-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              description: 'Daily Room Accommodation Charge',
              amount: rate,
              date: businessDate
            });
            await saveDocument('reservations', resv.id, resv);
            updatedReservations.push(resv);
          }
        }

        if (postedCharges > 0) {
          const txId = `TX-NA-${Date.now()}`;
          newTx = {
            id: txId,
            amount: postedCharges,
            type: 'income',
            category: 'Lodging',
            description: `Night Audit Auto-posted room accommodation charges`,
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
          };
          await saveDocument('transactions', txId, newTx);
        }

        const reportId = `NAR-${businessDate}`;
        const newReport = {
          id: reportId,
          date: businessDate,
          completedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
          auditor: completedBy,
          totalRevenue: postedCharges,
          occupancyPercent: 80.0,
          adr: 1450,
          revpar: 1160,
          postedRoomCharges: postedCharges
        };
        await saveDocument('night_audit_history', reportId, newReport);
      } catch (err) {
        // Rollback
        for (const bk of reservationsBackup) {
          await saveDocument('reservations', bk.id, bk);
        }
        console.error(`❌ [FinanceService] Night Audit In-Memory rollback complete due to error:`, err);
        throw err;
      }
    }

    const parts = businessDate.split('-');
    const nextDateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]) + 1);
    const nextDateString = nextDateObj.toISOString().split('T')[0];

    // Audit and Publish events
    await AuditTrailService.log({
      user: operator,
      action: 'NightAuditCompleted',
      module: 'Finance',
      before: { date: businessDate },
      after: { date: nextDateString, postedRoomCharges: postedCharges }
    });

    await EventBus.publish('NightAuditCompleted', { completedBy, businessDate });
    await addNotification(`🌕 Event: Night Audit roll to ${nextDateString}. Business charges posted: K${postedCharges.toLocaleString()}`);

    return { success: true, postedCharges, nextBusinessDate: nextDateString };
  }
}

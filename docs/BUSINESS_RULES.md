# Business Rules Specification - White House Lodge ERP

## Overview
This document lays out the core business rules, tax calculations, operations workflows, and statutory rules enforced within the White House Lodge ERP system.

---

## 1. Statutory Taxes & Deductions (Zambian Legislation)

### Value Added Tax (VAT)
- **Standard Rate**: **16%**
- Applied to all Restaurant sales, Point of Sale (POS) orders, and room tariffs unless explicitly noted as zero-rated or exempt.

### Pay-As-You-Earn (PAYE) Income Tax
PAYE deductions are calculated based on the official progressive tax bands in Zambia:
- **Band 1 (Tax-Free)**: Up to **K5,100** per month -> **0%**
- **Band 2**: Over **K5,100** up to **K6,200** -> **20%**
- **Band 3**: Over **K6,200** up to **K8,900** -> **30%**
- **Band 4**: Over **K8,900** -> **37%**

### National Pension Scheme Authority (NAPSA)
- **Employee Contribution**: **5%** of gross basic salary.
- **Employer Contribution**: **5%** of gross basic salary.
- Subject to the standard statutory monthly ceiling.

### National Health Insurance Management Authority (NHIMA)
- **Employee Contribution**: **1%** of gross basic salary.
- **Employer Contribution**: **1%** of gross basic salary.

---

## 2. Hospitality Guest Lifecycle

### Check-In Workflow Rules
- A reservation can only be checked in if the assigned room status is currently **`vacant_clean`**.
- It is strictly forbidden to check in a guest to a room marked `occupied`, `vacant_dirty`, or `maintenance`.
- Upon successful Check-In:
  1. Reservation status changes to `checked_in`.
  2. Room status changes to `occupied`.
  3. A Guest Folio is initialized to accumulate real-time hotel, food, laundry, and beverage charges.

### POS & Service Charge Accrual
- Active checked-in guests can post meals, drinks, and incidentals directly to their room folio.
- The POS terminal validates that:
  - The target room number is currently `occupied`.
  - There is an active `checked_in` reservation matching that room.
- Posted charges dynamically increase the reservation's `totalAmount` and `balanceOutstanding` parameters in Firestore.

### Check-Out & Billing Settle
- Checking out requires that the `balanceOutstanding` is **`0.00`** (fully settled).
- Payment can be processed in parts (deposits) or in full. All payments write a record to the General Ledger transactions collection (`transactions`) to maintain double-entry balance.
- Upon checkout:
  1. Reservation status changes to `checked_out`.
  2. Room status is updated to **`vacant_dirty`** immediately.
  3. A new `housekeeping` task is generated and pushed to the housekeepers' queue.

---

## 3. Housekeeping & Maintenance Cycle

### Cleaning Chain
- Housekeepers pick up `vacant_dirty` rooms from their queue.
- Initiating cleaning changes the task state to `cleaning`.
- Once cleaning completes, the room is put in state `vacant_clean` after passing inspection, making it eligible for the next reservation.

### Maintenance Blockouts
- If structural or physical issues are reported (via Maintenance module), the room state is immediately set to `maintenance`.
- The room is barred from appearing in front-office search and cannot be selected for new bookings until the maintenance ticket status is updated to `resolved`.

---

## 4. Financial ledger & Night Audit Controls

### Double-Entry Ledgers
- Every financial change (such as Guest payment or Stock purchasing) must issue a ledger journal entry.
- Transactions are categorized strictly under:
  - `revenue` (Room bookings, F&B sales)
  - `expense` (Stock replenishment, HR wages, maintenance bills)
  - `asset` (Cash in hand, bank accounts)
  - `liability` (Guest deposits for future stays)

### Night Audit Rule
- Night audits lock the operations of the previous calendar/business day.
- System rolls the business date forward.
- System automatically runs cron operations that:
  - Accrue the daily room tariff to all checked-in guests' folios.
  - Reconcile room occupancy stats.
  - Aggregate day-end financial snapshots to compile Trial Balances.

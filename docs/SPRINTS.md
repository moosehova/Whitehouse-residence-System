# Sprint Development Plan - White House Lodge ERP

## Overview
This document serves as the official master roadmap for White House Lodge ERP development, dividing the project into scoped, compile-verified, and incremental "Sprints".

---

## Roadmap Tracker

### ⏹ Sprint 0: Clean Architecture & Stabilization (CURRENT)
- **Goal**: Restore the codebase compiler, clean up historical duplications, resolve port/connection conflicts, and establish documentation boundaries.
- **Completed Objectives**:
  - [x] Clear compilation blockages (fixed missing destructured states).
  - [x] Stabilize PORT 3000 ingress binding in `server.ts`.
  - [x] Clear port conflicts for internal WebSockets.
  - [x] Clean up obsolete, redundant fix scripts and patch files at the root level.
  - [x] Establish the `/docs` single source of truth directory.
- **Status**: **100% Completed**

---

### ⏹ Sprint 1: Operational Integrity
- **Goal**: Verify, harden, and complete the critical operational workflows from guest check-in to checkout.
- **Objectives**:
  - [ ] Front Office Cycle: Create Booking -> Assign vacant_clean Room -> Check In -> Folio Generation -> Checkout.
  - [ ] POS Charges Cycle: Post F&B and Laundry charges directly to checked_in reservation's Folio -> Increment `totalAmount`.
  - [ ] Inventory Cycle: Automatically reduce stock levels upon meal posting -> Trigger low stock alerts.
  - [ ] Finance Ledger: Write payment settlements directly to cashbook ledger and link transactions to active general ledger accounts.
  - [ ] Progressive Payroll PAYE, NAPSA, and NHIMA Progressive Deductions Grid.
- **Status**: **Active (Next up)**

---

### ⏹ Sprint 2: Advanced Reservation & Booking Engine
- **Goal**: Expand front desk operations to accommodate commercial volume.
- **Objectives**:
  - [ ] Group & Corporate multi-room bookings.
  - [ ] Interactive room availability grid (Drag-and-Drop booking calendar).
  - [ ] Out-of-service / Room maintenance blocking mechanisms.
  - [ ] Pro-forma Quotation engine integrated with the Document Centre.
- **Status**: **Backlog**

---

### ⏹ Sprint 3: Housekeeping & Facility Management
- **Goal**: Automate internal facility operations.
- **Objectives**:
  - [ ] Automated cleaning scheduling based on checkout events.
  - [ ] Housekeeping supervisor inspection sign-offs.
  - [ ] Lost & Found logging module.
  - [ ] Linen, towels, and cleaning agent inventory tracking.
- **Status**: **Backlog**

---

### ⏹ Sprint 4: Professional Accounting & Trial Balances
- **Goal**: Fully mature the hotel's finance and ledger module.
- **Objectives**:
  - [ ] Comprehensive Double-Entry Ledger Posting.
  - [ ] Multi-department budget controls.
  - [ ] Automatically calculated progressive Trial Balance and VAT reports.
  - [ ] Fixed asset depreciation logs.
- **Status**: **Backlog**

---

### ⏹ Sprint 5: Commercial Integrations & Release (v1.0)
- **Goal**: Connect external providers and launch live operations for White House by Pebbles Lodge.
- **Objectives**:
  - [ ] OTA synchronization (Booking.com, Expedia).
  - [ ] Zambian Payment Gateway integration (MTN Mobile Money, Airtel Money, Zamtel Kwacha, Visa/Mastercard).
  - [ ] SMS Gateway for guest confirmation & invoice delivery.
  - [ ] Automated email receipts.
- **Status**: **Backlog**

---

## Definition of Done (DoD) for Sprints
To ensure a high standard of craftsmanship, a Sprint can only be closed once:
1. **Compilation**: The application compiles cleanly with zero TypeScript (`tsc --noEmit`) and bundler errors.
2. **Linter**: The codebase passes `npm run lint` with zero errors.
3. **Database Integration**: Read/Write operations write directly to Firestore (or development fallback), with zero fake mock states in production.
4. **No Duplications**: Any new views or forms reuse shared components (e.g., `Card`, `EnterpriseTable`, `PageHeader`, `StatusBadge`).
5. **No Visual Clutter**: Margin spacing is consistent and lacks unrequested system coordinates or mock diagnostic lines.

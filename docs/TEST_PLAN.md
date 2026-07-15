# Test Plan Specification - White House Lodge ERP

## Overview
This test plan validates the end-to-end core operational integrity of the White House Lodge ERP. Tests can be simulated manually via the user interface or programmatically via REST client calls to ensure that state modifications and event triggers cascade correctly.

---

## 1. End-to-End Operational Lifecycle Test Case

### Test Case Goal
Validate a complete operational stay: from reservation creation, room check-in, accrual of POS and laundry charges, bill settlement, and checkout, to room cleaning and availability release.

### Test Steps & Validation Criteria

| Step | Action | Expected Outcome | Status |
| :---: | :--- | :--- | :---: |
| **1** | Create a Reservation for Guest "Jane Doe" in Room "102". | Reservation status is set to `pending`. Room "102" is locked under this reservation. | [ ] |
| **2** | Navigate to Rooms and verify Room "102" is `vacant_clean`. | Room "102" is clean and eligible for immediate check-in. | [ ] |
| **3** | Execute **Check-In** for Jane Doe. | Reservation status updates to `checked_in`. Room "102" status transitions to `occupied`. | [ ] |
| **4** | Post a Restaurant POS order of **K150.00** to Room "102". | A charge is added to Jane Doe's folio. Reservation `totalAmount` increments by K150.00, and `balanceOutstanding` updates. | [ ] |
| **5** | Post a Mini Bar charge of **K80.00** to Room "102". | Folio increments. `totalAmount` increases accordingly. | [ ] |
| **6** | Attempt to **Check-Out** Room "102" without settling payment. | System **blocks checkout** and shows warning: "Outstanding balance must be settled before checkout." | [ ] |
| **7** | Process a Payment of the full outstanding balance. | Payment transaction is posted to the Cashbook. Reservation `balanceOutstanding` becomes `0.00` and `paymentStatus` is `fully_paid`. | [ ] |
| **8** | Generate and print Guest Invoice. | PDF/Invoice containing the room tariff and all folio charges is successfully compiled in the Document Centre. | [ ] |
| **9** | Execute **Check-Out** for Jane Doe. | Reservation status transitions to `checked_out`. Room "102" status transitions to `vacant_dirty`. | [ ] |
| **10**| Inspect the Housekeeping Task Queue. | A new cleaning task for Room "102" appears with status `pending`. | [ ] |
| **11**| Set Room "102" cleaning task to "In Progress". | Task status updates to `cleaning`. | [ ] |
| **12**| Mark Room "102" cleaning task as Completed. | Task is removed from the active queue. Room "102" status returns to `vacant_clean`, ready for the next booking cycle. | [ ] |

---

## 2. Point of Sale & Inventory Synchronization Test

### Test Steps & Validation Criteria
- **Pre-requisite**: Check inventory of "Zambian Mosi Lager" in the Inventory Module (assume quantity = 50 bottles).
- **Step 1**: Open the POS Terminal and place a drink order of 5 Mosi Lagers for an occupied room.
- **Step 2**: Post the POS order.
- **Validation**:
  - [ ] POS ticket is generated.
  - [ ] F&B revenue is logged in transactions.
  - [ ] Inventory count of Mosi Lager decreases from 50 to 45.
  - [ ] If stock drops below threshold, verify that a red **Low Stock Alert** badge is appended to the item row.

---

## 3. Financial double-entry trial balance Test

### Test Steps & Validation Criteria
- **Pre-requisite**: Record current cashbook debit and credit sums.
- **Step 1**: Register a room booking payment transaction of **K1,500.00** cash.
- **Step 2**: Register an expense transaction of **K400.00** cash for purchasing cleaning supplies.
- **Validation**:
  - [ ] Transactions collection holds both records.
  - [ ] General Ledger asset accounts show correct balances (Debits increase by K1,500; Credits decrease by K400).
  - [ ] Cashbook Trial Balance reflects a net positive of K1,100.00.

---

## 4. Payroll progresive PAYE Tax Test

### Test Steps & Validation Criteria
- **Pre-requisite**: Select an employee with a Basic Salary of **K10,000.00**.
- **Step 1**: Trigger payroll calculation for the month.
- **Validation**:
  - [ ] **NAPSA Deduction**: Gross * 5% = **K500.00**
  - [ ] **NHIMA Deduction**: Gross * 1% = **K100.00**
  - [ ] **PAYE Deductions**: Computed using progressive brackets:
    - K0 - K5,100 @ 0% = K0
    - K5,100 - K6,200 @ 20% = K220.00
    - K6,200 - K8,900 @ 30% = K810.00
    - K8,900 - K10,000 @ 37% = K407.00
    - **Total PAYE** = 220 + 810 + 407 = **K1,437.00**
  - [ ] **Net Salary**: Gross - NAPSA - NHIMA - PAYE = **K7,963.00**
  - [ ] Verify payslip reflects these exact statutory figures.

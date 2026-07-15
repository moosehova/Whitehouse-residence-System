# User Roles & Security Matrix - White House Lodge ERP

## Overview
Access control within the ERP is governed by functional roles. In web requests, operations are authorized by passing the role in the header parameter `x-user-role`. 

---

## 1. Functional Roles

### Receptionist (`reception`)
The primary front office operator.
- **Permitted Modules**: Front Office, Reservations, Rooms, CRM.
- **Allowed Operations**:
  - Search room availability.
  - Create, modify, or cancel guest reservations.
  - Perform Check-In and checkout.
  - Settle outstanding guest balances.

### F&B Cashier / POS Operator (`pos`)
Restaurant, lounge, and cafe staff.
- **Permitted Modules**: Point of Sale (POS), Food Inventory.
- **Allowed Operations**:
  - Register food & beverage orders.
  - Query guest occupation status by room number.
  - Post POS charges to guest room folios.
  - Print order tickets and guest invoices.

### Housekeeper / Supervisor (`housekeeping`)
Lodge cleaning and room prep crew.
- **Permitted Modules**: Rooms, Housekeeping.
- **Allowed Operations**:
  - View list of cleaning tasks.
  - Mark a room cleaning as "in progress" or "completed".
  - Perform room status inspections.
  - Trigger maintenance alerts for broken amenities.

### Finance Manager / Accountant (`finance`)
Lodge financial controller.
- **Permitted Modules**: Finance, Ledgers, Reports, Banking, Statutory, General Ledger.
- **Allowed Operations**:
  - Audit posted guest charges.
  - View cashbooks, general ledger transactions, and Trial Balances.
  - Process supplier invoices and payment expenses.
  - Compile and generate statutory tax files (VAT, PAYE, NAPSA, NHIMA).
  - Run and sign off on Night Audits.

### HR Manager / Payroll Officer (`hr`)
Employee relationship manager.
- **Permitted Modules**: HR, Staff Directory, Payroll.
- **Allowed Operations**:
  - Register new employees and maintain contract dates.
  - Log attendance records.
  - Generate progressive PAYE payslips.
  - Archive worker documentation.

### System Administrator (`admin`)
The system supervisor and technical lead.
- **Permitted Modules**: System Administration, Settings, Audit Logs, AI Insights.
- **Allowed Operations**:
  - Oversee full system database collections.
  - Inspect system audit logs (`audit_logs`) tracking "before" and "after" actions.
  - Manage system properties and parameters.
  - Load demo dataset.

---

## 2. Permission Access Control Matrix

| ERP Module | Reception (`reception`) | POS Operator (`pos`) | Housekeeping (`housekeeping`) | Finance (`finance`) | HR Manager (`hr`) | Admin (`admin`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Front Office** | Read / Write | Read Only | Read Only | Read Only | No Access | Read / Write |
| **Rooms** | Read / Write | Read Only | Read / Write | Read Only | No Access | Read / Write |
| **POS Ordering** | Read Only | Read / Write | No Access | Read Only | No Access | Read / Write |
| **Housekeeping** | Read Only | No Access | Read / Write | No Access | No Access | Read / Write |
| **Maintenance** | Read / Write | No Access | Read / Write | No Access | No Access | Read / Write |
| **Inventory** | Read Only | Read / Write | Read Only | Read / Write | No Access | Read / Write |
| **Finance / Ledgers**| Read Only | No Access | No Access | Read / Write | No Access | Read / Write |
| **HR / Payroll** | No Access | No Access | No Access | Read Only | Read / Write | Read / Write |
| **Audit Logs** | No Access | No Access | No Access | Read Only | No Access | Read / Write |
| **AI Strategic Advisor**| No Access | No Access | No Access | Read / Write | No Access | Read / Write |
| **Settings** | No Access | No Access | No Access | No Access | No Access | Read / Write |

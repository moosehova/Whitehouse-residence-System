# System Architecture - White House Lodge ERP

## Overview
The White House Lodge Enterprise Resource Planning (ERP) system is a full-stack, domain-driven web application built with a modern, reactive frontend and a light service-oriented backend. It operates securely under the constraint of server-side operations and uses durable real-time cloud database solutions (Firebase Firestore) alongside server-side intelligence (Gemini 2.5).

---

## High-Level Architecture Diagram
```
+-------------------------------------------------------------+
|                     PRESENTATION LAYER                      |
|  React 19 SPA (Vite) + Tailwind CSS + Lucide Icons         |
|  - Real-time Dashboard & Front Office Modules              |
|  - ERPContext State Broker (Durable Synchronization)        |
+------------------------------+------------------------------+
                               |
                      JSON HTTP REST Requests
                               |
+------------------------------v------------------------------+
|                        BACKEND API                          |
|  Express.js Server (Node.js CJS / TypeScript Runtime)      |
|  - Port: 3000 (Dockerized Container Port Ingress)           |
|  - Security: Role-Based Routing (X-User-Role Header)       |
+--------------+---------------+--------------+---------------+
               |               |              |
         Service Calls    Publish Event   AI Prompt
               |               |              |
+--------------v-------+  +----v-------+  +---v---------------+
|    DOMAIN SERVICES   |  |  EVENTBUS  |  |  GEMINI AI ENGINE |
| - ReservationService |  | Sync-Memory|  | @google/genai SDK |
| - RoomService        |  | Event Broker |  | Model: gemini-2.5  |
| - HousekeepingService|  +----+-------+  +-------------------+
| - POSService         |       |
| - FinanceService     |  Dispatches to Subscriptions
| - InventoryService   |       |
| - MaintenanceService |  +----v------------------------------+
| - AuditTrailService  |  | EVENT SUBSCRIPTIONS               |
+--------------+-------+  | - GuestCheckedOut -> RoomDirty     |
               |          | - GuestCheckedIn -> FolioCreated  |
               |          | - POSOrderPosted -> LedgerUpdate  |
               +----------+-----------------------------------+
                               |
                     Durable CRUD Requests
                               |
+------------------------------v------------------------------+
|                      PERSISTENCE LAYER                      |
|  Firebase Firestore (Durable Cloud Database)                |
|  - Collection Schemas (Rooms, Reservations, Ledger, etc.)  |
|  - Offline / Local Development Fallback Engine              |
+-------------------------------------------------------------+
```

---

## Architectural Principles

### 1. Unified Design System & Spacing
- Visual density is calibrated to match a clean, high-contrast Slate theme (off-whites, deep charcoals, and professional indigo highlights).
- Generic visual clutter, status logs, or unrequested telemetry rails are strictly banned.
- All layouts employ fluid sizing using container widths (`max-w-7xl mx-auto`) and a uniform spatial scale.

### 2. Event-Driven Decoupling
- Modules do not mutate state across boundaries directly. Business events are dispatched to the `EventBus` in `server.ts`.
- Subscriptions are registered via `initSubscriptions()`, allowing clean asynchronous execution (e.g., checking out a guest immediately sets the room state to "dirty" and generates a housekeeping task without block-chaining the REST call).

### 3. State Management & Single Source of Truth
- The client UI relies on the React Context `ERPContext` which polls or streams updates from the backend `/api` routes.
- Component state mutations are fully proxied through API requests, ensuring local states never drift from the database.

### 4. Server-Side Security
- All sensitive operations (AI Prompt building, Firestore DB updates, secure document serialization) are handled server-side.
- Private configurations (e.g., `GEMINI_API_KEY`) are managed entirely through environment variables and are never exposed to the client.

# Deployment Guide - White House Lodge ERP

## Overview
The White House Lodge ERP compiles into a highly optimized client bundle and a Node.js-based Express backend. It is designed to deploy within a sandboxed Cloud Run container environment behind an NGINX reverse proxy.

---

## 1. Network Constraints

### Port Configuration
- **MANDATORY PORT**: **3000**
- Port `3000` is the ONLY externally accessible port routed by the container ingress reverse proxy.
- Configuring the application or development server to bind to any other port (e.g., 3001, 5173, etc.) will result in connection timeouts.
- In `server.ts`, the server binds to:
  ```typescript
  app.listen(3000, '0.0.0.0', () => { ... });
  ```

---

## 2. Environment Variables Specification

Ensure these variables are declared in `.env.example` and configured within your runtime cluster settings (do not commit actual values to Git).

```env
# Node Environment Setup
NODE_ENV=production

# Gemini LLM Integration
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Configuration (Optional - Falls back to In-Memory if not provided)
FIREBASE_PROJECT_ID=ai-studio-whitehouselodgee-0a5f7a37-cc86-4d70-8728-f33395acc7c8
```

---

## 3. Local Development Build vs. Production Bundle

### Production Build & Compile Lifecycle
The system compiles TypeScript dynamically for backend execution and bundles the client frontend via Vite:
1. **Frontend Asset Compiling**:
   - Compiles static React files via `vite build`, dumping assets inside `/dist`.
2. **Backend Server Compiling**:
   - Compiles backend TypeScript files into a bundled, single CommonJS file (`/dist/server.cjs`) via `esbuild`.
   - Running as CommonJS (`.cjs`) bypasses Node's strict ESM path validations and speeds up container cold-starts.
3. **Execution Command**:
   - Spawns the production server using:
     ```bash
     npm run build && npm run start
     ```
   - Production execution runs the compiled bundle:
     ```bash
     node dist/server.cjs
     ```

---

## 4. Firebase Provisioning & Security Rules
- **Firestore DB ID**: `ai-studio-whitehouselodgee-0a5f7a37-cc86-4d70-8728-f33395acc7c8`
- Ensure Firestore collection read/write security rules are locked down to prevent direct, unauthenticated client writes to administrative collections like `staff`, `transactions`, or `audit_logs` in a live staging environment.
- The React frontend connects via the Firebase Client Web SDK, but delegates all transactional actions (like check-in/out and ledger postings) to the server-side REST API `/api/events` proxy to maintain database integrity.

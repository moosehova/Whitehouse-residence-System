# Cloudflare Worker scaffold

This branch now includes a minimal Worker entry point and an R2 binding for the existing private bucket.

## Bindings

- `ASSETS`: Vite build output in `dist`.
- `FILES`: private R2 bucket `whitehouse-crm-files`.

## Current behavior

- `GET /api/health` reports Worker runtime and the pending database/auth integration states.
- Other `/api/*` paths return 503 intentionally. No unauthenticated CRM API has been exposed.
- Non-API requests are served from the Vite SPA assets.
- `cloudflare/storage.ts` contains private R2 primitives. Call these only from routes that have verified a Better Auth session and enforced role/property authorization.

## Important

This scaffold is not a production deployment. The existing Vite build still bundles the legacy Express server and Firebase-backed modules; those must be removed from the Worker build path before deployment. Do not connect the production domain or switch traffic yet.

The R2 bucket must remain private. Do not create public development URLs or expose R2 credentials in source control.

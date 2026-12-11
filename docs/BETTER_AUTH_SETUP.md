# Better Auth implementation

The migration branch now contains the first Better Auth integration using Neon PostgreSQL over the Neon HTTP driver.

## Files

- `cloudflare/auth-schema.ts`: Drizzle table mapping for Better Auth.
- `cloudflare/auth.ts`: creates the auth instance per request using the Neon HTTP driver.
- `src/lib/auth-client.ts`: browser client for sign-in, sign-up, sign-out and session hooks.
- `cloudflare/worker.ts`: mounts Better Auth at `/api/auth/*`.

## Required Worker secrets/variables

- `DATABASE_URL`: Neon connection string for the `whitehouse_crm` database.
- `BETTER_AUTH_SECRET`: at least 32 random bytes, stored as a Cloudflare Worker secret.
- `BETTER_AUTH_URL`: canonical HTTPS URL for the staging Worker/custom test domain.

Never commit any of these values.

## Email verification

Email/password login is enabled, but public sign-up is disabled. Existing staff accounts must be provisioned through a controlled owner-only process. Configure a transactional email provider and Better Auth's verification and password-reset delivery callbacks before enabling invitation-based onboarding or self-service password resets.

## Initial administrator provisioning

Public sign-up must remain unavailable for the staff CRM. Create the first administrator through a controlled, one-time provisioning script or an owner-only invitation workflow after the email provider is configured. The public client must not be allowed to choose role, property ID or active status. Those fields are marked `input: false` and default to least privilege.

## Schema and migration

The existing Neon foundation migration creates the Better Auth core tables. The Drizzle schema maps those existing tables. Keep schema changes in reviewed SQL/Drizzle migrations; do not use an automatic production schema push.

## Important limitations

- Better Auth routes are mounted, but the React login UI has not yet been wired into the app.
- Email delivery is not configured yet, so verification and password-reset emails cannot be delivered until a provider is selected and secrets are added.
- All non-auth CRM API routes intentionally remain HTTP 503 until migrated to Neon and protected by verified sessions and role/property authorization.
- The frontend still contains legacy Firebase imports and must not be deployed as a finished Firebase-free application yet.

# White House CRM: Cloudflare + Neon migration

## Target architecture

- React frontend: Cloudflare Pages or a static asset binding served by a Worker.
- API: Cloudflare Worker.
- Relational database: Neon PostgreSQL.
- Authentication: Better Auth, using the same Neon database.
- File storage: private Cloudflare R2 bucket.
- AI: keep the existing Gemini integration behind the Worker and store its key as a Worker secret.

## Migration safety

The migration branch is isolated from `main`. Do not switch production DNS or disable the current Firebase project during development.

The first database migration creates Better Auth-compatible PostgreSQL tables, a JSONB compatibility store for Firestore documents, storage metadata, and audit logs. The JSONB store deliberately preserves current collection names, document IDs, property IDs, and payloads while the API is moved. It is a bridge, not a commitment to keep every domain entity unnormalized forever.

Do not seed production with the sample arrays in `server/db.ts`. They are development/demo fixtures and must not be treated as a source of live hotel records.

## Data migration procedure

1. Export each live Firestore collection from the actual Firebase project using an authorized export or a controlled Admin SDK script.
2. Record per-collection document counts and export checksums.
3. Import original document IDs and payloads into `erp_records`, deriving `property_id` from each record where available and using the configured default only when absent.
4. Verify counts, IDs, sample records, monetary totals, date fields, and relationships.
5. Inventory Firebase Storage objects separately; copy bytes to R2 and preserve original filenames/content types and references in `storage_objects`.
6. Run the new API against a staging copy and reconcile writes before cutover.

No credentials, Firebase service-account keys, Neon connection strings, or R2 tokens belong in Git.

## Authentication plan

Better Auth owns login, password hashing, sessions, email verification, password resets, and optional social sign-in. The application role and property scope are stored on the authenticated user record. The API must derive the user and role from a verified Better Auth session, never from a caller-supplied `x-user-role` header.

Firebase password hashes are not assumed portable. Existing staff should receive a secure password-reset/invitation flow. Do not migrate Firebase password hashes unless a verified, supported hash compatibility path is established.

## Cloudflare bindings and secrets

Expected Worker bindings:
- `DB`: Neon connection, via Neon serverless driver or Cloudflare Hyperdrive.
- `FILES`: private R2 bucket binding.
- `GEMINI_API_KEY`: Worker secret.
- Better Auth secret and canonical application URL: Worker secrets/vars.

R2 object keys should be private and unguessable. Upload/download should be authorized by the Worker and checked against the user's property and role.

## Current source findings

- The frontend currently initializes Firebase Auth and Firestore in `src/lib/firebase.ts`.
- `src/context/ERPContext.tsx` uses Firestore listeners and also has REST polling fallback.
- `server/db.ts` uses Firebase's Web SDK, reads a local Firebase config file with Node filesystem APIs, and has an in-memory fallback.
- `server.ts` is an Express/Vite development server and uses `app.listen`; it needs a Worker-compatible entry point.
- Some API routes trust `x-user-role`; replace this with verified server-side session authorization before deployment.
- The committed `firestore.rules` allow public reads and writes. Confirm deployed Firebase rules separately; never rely on this ruleset for production security.

## Current status

- Git branch: `cloudflare-neon-migration`
- Neon project: `White House CRM`
- Neon region: `aws-eu-central-1`
- PostgreSQL: 18
- Neon project is newly created and currently has no imported CRM records.
- Cloudflare R2 bucket and Worker deployment are not yet provisioned.

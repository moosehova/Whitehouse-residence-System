-- White House CRM: Neon PostgreSQL foundation
-- This migration is additive and safe to apply to a new, empty Neon project.
-- Business records are initially stored as JSONB to preserve the current
-- Firestore document shapes and IDs during the migration. Normalization can
-- happen incrementally without losing the original payloads.

CREATE TABLE IF NOT EXISTS "user" (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL DEFAULT false,
  image text,
  role text NOT NULL DEFAULT 'reception',
  property_id text NOT NULL DEFAULT 'Lusaka_Branch_001',
  is_active boolean NOT NULL DEFAULT true,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "session" (
  id text PRIMARY KEY,
  "expiresAt" timestamptz NOT NULL,
  token text NOT NULL UNIQUE,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS session_user_id_idx ON "session"("userId");
CREATE INDEX IF NOT EXISTS session_expires_at_idx ON "session"("expiresAt");

CREATE TABLE IF NOT EXISTS "account" (
  id text PRIMARY KEY,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  scope text,
  password text,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS account_user_id_idx ON "account"("userId");
CREATE UNIQUE INDEX IF NOT EXISTS account_provider_account_idx
  ON "account"("providerId", "accountId");

CREATE TABLE IF NOT EXISTS "verification" (
  id text PRIMARY KEY,
  identifier text NOT NULL,
  value text NOT NULL,
  "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS verification_identifier_idx ON "verification"(identifier);

-- Compatibility store for current Firestore collections. The composite key
-- preserves collection/document identity and supports multiple properties.
CREATE TABLE IF NOT EXISTS erp_records (
  collection_name text NOT NULL,
  id text NOT NULL,
  property_id text NOT NULL DEFAULT 'Lusaka_Branch_001',
  data jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (collection_name, id, property_id)
);
CREATE INDEX IF NOT EXISTS erp_records_property_collection_idx
  ON erp_records(property_id, collection_name);
CREATE INDEX IF NOT EXISTS erp_records_data_gin_idx
  ON erp_records USING gin(data);

-- R2 stores the actual bytes. This table stores ownership, metadata and the
-- private object key only. Never store public credentials or signed URLs here.
CREATE TABLE IF NOT EXISTS storage_objects (
  id text PRIMARY KEY,
  property_id text NOT NULL DEFAULT 'Lusaka_Branch_001',
  bucket_key text NOT NULL UNIQUE,
  original_filename text NOT NULL,
  content_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
  uploaded_by text REFERENCES "user"(id) ON DELETE SET NULL,
  related_collection text,
  related_record_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS storage_objects_related_idx
  ON storage_objects(property_id, related_collection, related_record_id);

CREATE TABLE IF NOT EXISTS audit_logs (
  id text PRIMARY KEY,
  property_id text NOT NULL DEFAULT 'Lusaka_Branch_001',
  user_id text REFERENCES "user"(id) ON DELETE SET NULL,
  actor_label text,
  action text NOT NULL,
  module text NOT NULL,
  before_data jsonb,
  after_data jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_logs_property_created_idx
  ON audit_logs(property_id, created_at DESC);

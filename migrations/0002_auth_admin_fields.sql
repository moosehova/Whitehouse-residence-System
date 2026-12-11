-- Better Auth Admin plugin fields and separate ERP staff role.
ALTER TABLE "user"
  ADD COLUMN IF NOT EXISTS banned boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "banReason" text,
  ADD COLUMN IF NOT EXISTS "banExpires" timestamptz,
  ADD COLUMN IF NOT EXISTS staff_role text NOT NULL DEFAULT 'reception';
ALTER TABLE "user" ALTER COLUMN role SET DEFAULT 'user';
ALTER TABLE "session" ADD COLUMN IF NOT EXISTS "impersonatedBy" text;

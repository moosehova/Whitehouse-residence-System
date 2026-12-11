import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { createAuth } from "../cloudflare/auth";

const email = "moosehova@gmail.com";
const name = "Musole Chitoti";
const password = process.env.ADMIN_PASSWORD;

async function main() {
  const { DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL } = process.env;
  if (!DATABASE_URL || !BETTER_AUTH_SECRET || !BETTER_AUTH_URL) {
    throw new Error("Set DATABASE_URL, BETTER_AUTH_SECRET and BETTER_AUTH_URL in your local environment.");
  }
  if (!password || password.length < 12) {
    throw new Error("Set ADMIN_PASSWORD to a unique password of at least 12 characters. Do not commit it or send it in chat.");
  }
  const sql = neon(DATABASE_URL);
  const existing = await sql`SELECT id FROM "user" WHERE lower(email) = lower(${email}) LIMIT 1`;
  if (existing.length) throw new Error("This email already exists. No changes were made; verify the account before proceeding.");

  const auth = createAuth({ DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL });
  const created = await auth.api.createUser({
    body: { email, name, password, role: "admin", data: { propertyId: "Lusaka_Branch_001", staffRole: "admin", isActive: true } },
  });
  if (!created?.user?.id) throw new Error("Better Auth did not confirm administrator creation.");
  console.log(`Created initial administrator: ${created.user.email} (role: admin). Password was not printed.`);
}
main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Administrator bootstrap failed.");
  process.exitCode = 1;
});

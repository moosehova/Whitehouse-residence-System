import { createAuth, type AuthEnv } from "./auth";

export interface Env extends AuthEnv {
  ASSETS: Fetcher;
  FILES: R2Bucket;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return json({
        status: "ok",
        service: "White House CRM",
        runtime: "cloudflare-workers",
        storage: "r2-bound",
        database: "neon-configured",
        authentication: "better-auth-mounted",
      });
    }

    if (url.pathname.startsWith("/api/auth/")) {
      if (!env.DATABASE_URL || !env.BETTER_AUTH_SECRET || !env.BETTER_AUTH_URL) {
        return json({ error: "Authentication service is not configured" }, 503);
      }
      const auth = createAuth(env);
      return auth.handler(request);
    }

    // CRM business APIs stay closed until each route is migrated to Neon
    // and protected with a verified Better Auth session + role/property checks.
    if (url.pathname.startsWith("/api/")) {
      return json({ error: "API route not configured" }, 503);
    }

    return env.ASSETS.fetch(request);
  },
};

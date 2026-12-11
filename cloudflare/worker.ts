export interface Env {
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
        database: "pending-neon-adapter",
        authentication: "pending-better-auth",
      });
    }

    // API routes are deliberately not exposed until Better Auth session
    // verification and role/property authorization are wired in.
    if (url.pathname.startsWith("/api/")) {
      return json({ error: "API route not configured" }, 503);
    }

    return env.ASSETS.fetch(request);
  },
};

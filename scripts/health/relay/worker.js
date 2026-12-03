/**
 * Cloudflare Worker that relays Health Auto Export → GitHub repository_dispatch.
 *
 * Health Auto Export can POST to any URL but cannot shape the body the way
 * GitHub's dispatch endpoint needs, so this ~30-line worker sits in between.
 * Free tier is more than enough for one request per day.
 *
 * Deploy (once):
 *   npm i -g wrangler && wrangler login
 *   npx wrangler deploy -c scripts/health/relay/wrangler.toml
 *   npx wrangler secret put RELAY_SECRET -c scripts/health/relay/wrangler.toml   # any long random string
 *   npx wrangler secret put GITHUB_TOKEN -c scripts/health/relay/wrangler.toml   # fine-grained PAT, this repo only, "Contents: read/write"
 *
 * Then in Health Auto Export → Automations → new REST API automation:
 *   URL      https://health-relay.<your-subdomain>.workers.dev
 *   Method   POST, format JSON, aggregate by day
 *   Headers  X-Relay-Secret: <RELAY_SECRET>
 *   Metrics  Weight, Body Fat Percentage, Resting Heart Rate, Steps, Active Energy
 *   Workouts enabled (so runs flow in too; Strava is then optional)
 *   Schedule daily, period "previous day" (or last 7 days to backfill gaps)
 */
const REPO = "ahmd-mohsin/ahmd-mohsin.github.io";

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("POST only", { status: 405 });
    if (request.headers.get("X-Relay-Secret") !== env.RELAY_SECRET) {
      return new Response("forbidden", { status: 403 });
    }
    let payload;
    try {
      payload = await request.json();
    } catch {
      return new Response("invalid JSON", { status: 400 });
    }
    // GitHub caps client_payload at ~64 KB; a daily export is a few KB.
    const body = JSON.stringify({ event_type: "health-export", client_payload: payload });
    if (body.length > 60000) return new Response("payload too large; export fewer days", { status: 413 });

    const res = await fetch(`https://api.github.com/repos/${REPO}/dispatches`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "health-relay",
        "Content-Type": "application/json",
      },
      body,
    });
    return new Response(res.ok ? "ok" : await res.text(), { status: res.ok ? 200 : 502 });
  },
};

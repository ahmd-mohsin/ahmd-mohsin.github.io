/**
 * Pull runs from Strava and merge them into src/data/health/runs.json.
 *
 * Environment (GitHub Actions secrets):
 *   STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN
 *
 * One-time setup to get a refresh token with `activity:read_all` scope:
 *   1. https://www.strava.com/settings/api → create an app (any name; callback
 *      domain "localhost").
 *   2. Open in a browser, replacing CLIENT_ID:
 *      https://www.strava.com/oauth/authorize?client_id=CLIENT_ID&response_type=code
 *        &redirect_uri=http://localhost&approval_prompt=force&scope=activity:read_all
 *   3. Approve; copy `code=...` from the localhost URL you are redirected to.
 *   4. curl -X POST https://www.strava.com/oauth/token \
 *        -d client_id=CLIENT_ID -d client_secret=CLIENT_SECRET \
 *        -d code=CODE -d grant_type=authorization_code
 *      Save `refresh_token` from the response as the STRAVA_REFRESH_TOKEN secret.
 *
 * Only summary fields are stored (date, distance, moving time, average HR).
 * No GPS, no start location, no titles beyond the activity name.
 */
import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../../src/data/health/runs.json", import.meta.url);
const METERS_PER_MILE = 1609.344;

const { STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN } = process.env;
if (!STRAVA_CLIENT_ID || !STRAVA_CLIENT_SECRET || !STRAVA_REFRESH_TOKEN) {
  console.log("Strava secrets not set; skipping.");
  process.exit(0);
}

async function accessToken() {
  const res = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      refresh_token: STRAVA_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`Strava token refresh failed: ${res.status} ${await res.text()}`);
  return (await res.json()).access_token;
}

async function fetchRuns(token, afterEpoch) {
  const runs = [];
  for (let page = 1; page <= 20; page++) {
    const url = new URL("https://www.strava.com/api/v3/athlete/activities");
    url.searchParams.set("per_page", "200");
    url.searchParams.set("page", String(page));
    if (afterEpoch) url.searchParams.set("after", String(afterEpoch));
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`Strava activities failed: ${res.status} ${await res.text()}`);
    const batch = await res.json();
    for (const a of batch) {
      if (a.type !== "Run" && a.sport_type !== "Run" && a.sport_type !== "TrailRun") continue;
      runs.push({
        id: a.id,
        date: a.start_date_local.slice(0, 10),
        name: a.name,
        distance_mi: +(a.distance / METERS_PER_MILE).toFixed(2),
        moving_s: a.moving_time,
        avg_hr: a.has_heartrate && a.average_heartrate ? Math.round(a.average_heartrate) : null,
      });
    }
    if (batch.length < 200) break;
  }
  return runs;
}

const existing = JSON.parse(await readFile(FILE, "utf8"));
// On the first real run, drop the sample data entirely.
const prior = existing.sample ? [] : existing.runs;

// Re-fetch the last 30 days so edits on Strava propagate; keep older rows as-is.
const cutoff = Date.now() / 1000 - 30 * 86400;
const kept = prior.filter((r) => Date.parse(r.date + "T00:00:00Z") / 1000 < cutoff);
const fresh = await fetchRuns(await accessToken(), prior.length ? Math.floor(cutoff) : null);

const byId = new Map();
for (const r of [...kept, ...fresh]) byId.set(r.id ?? `${r.date}-${r.moving_s}`, r);
const runs = Array.from(byId.values()).sort((a, b) => a.date.localeCompare(b.date));

await writeFile(
  FILE,
  JSON.stringify({ source: "strava", sample: false, updated: new Date().toISOString().slice(0, 10), runs }, null, 2) + "\n",
);
console.log(`runs.json: ${runs.length} runs (${fresh.length} fetched).`);

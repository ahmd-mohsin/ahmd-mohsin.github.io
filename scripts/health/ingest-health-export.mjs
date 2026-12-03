/**
 * Merge a Health Auto Export payload into src/data/health/body.json
 * (daily metrics) and runs.json (running workouts).
 *
 * Primary use: weekly manual export from the HAE app, run locally via
 * `npm run health:publish <file.json>` (scripts/health/publish.sh).
 * Also invoked by the health-data workflow on `repository_dispatch`
 * (event_type "health-export") if the optional relay worker is used.
 * The payload is HAE's JSON export format:
 *
 *   { "data": { "metrics": [ { "name": "step_count", "units": "count",
 *       "data": [ { "date": "2026-12-02 00:00:00 -0800", "qty": 9800 } ] }, ... ],
 *     "workouts": [...] } }
 *
 * Usage: node scripts/health/ingest-health-export.mjs <payload.json>
 * (In Actions, the payload is extracted from $GITHUB_EVENT_PATH first.)
 */
import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../../src/data/health/body.json", import.meta.url);
const RUNS_FILE = new URL("../../src/data/health/runs.json", import.meta.url);
const KG_TO_LB = 2.2046226218;

const payloadPath = process.argv[2];
if (!payloadPath) {
  console.error("usage: node scripts/health/ingest-health-export.mjs <payload.json>");
  process.exit(1);
}
const payload = JSON.parse(await readFile(payloadPath, "utf8"));
const metrics = payload?.data?.metrics ?? payload?.metrics ?? [];

/** HAE metric name → our field, plus a value transform given the metric's units. */
const FIELDS = {
  weight_body_mass: ["weight_lb", (q, units) => (units === "kg" ? q * KG_TO_LB : q), 1],
  body_fat_percentage: ["body_fat_pct", (q) => q, 1],
  resting_heart_rate: ["resting_hr", (q) => q, 0],
  step_count: ["steps", (q) => q, 0],
  active_energy: ["active_kcal", (q, units) => (units === "kJ" ? q / 4.184 : q), 0],
  vo2_max: ["vo2_max", (q) => q, 1],
  // sleep_analysis rows carry `totalSleep` (hours) instead of `qty`.
  sleep_analysis: ["sleep_h", (q) => q, 1, "totalSleep"],
};

// Collect per-day values. HAE may send several samples per day for some
// metrics; we take the last sample for point metrics and the sum for counts.
const SUM = new Set(["steps", "active_kcal"]);
// Cumulative metrics for the day of the export are incomplete; the next export fills them in.
const today = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD in local time
const days = new Map();
for (const m of Array.isArray(metrics) ? metrics : []) {
  const spec = FIELDS[m.name];
  if (!spec) continue;
  const [field, convert, digits, valueKey] = spec;
  for (const row of m.data ?? []) {
    const date = String(row.date).slice(0, 10);
    const raw = valueKey ? row[valueKey] : row.qty ?? row.Avg;
    const qty = typeof raw === "number" ? raw : null;
    if (qty === null) continue;
    if (SUM.has(field) && date === today) continue;
    const value = convert(qty, m.units);
    const day = days.get(date) ?? { date };
    day[field] = SUM.has(field) && typeof day[field] === "number" ? day[field] + value : value;
    day[`__d_${field}`] = digits;
    days.set(date, day);
  }
}

/* ---- workouts → runs.json ---- */
const workouts = payload?.data?.workouts ?? payload?.workouts ?? [];
const KM_TO_MI = 0.621371;
const qty = (v) => (v && typeof v === "object" ? v.qty : typeof v === "number" ? v : null);
const newRuns = [];
for (const w of Array.isArray(workouts) ? workouts : []) {
  if (!/run/i.test(String(w.name ?? w.type ?? ""))) continue;
  const date = String(w.start ?? w.startDate ?? "").slice(0, 10);
  const dist = w.distance ?? w.totalDistance;
  let miles = qty(dist);
  if (miles != null && /km/i.test(dist?.units ?? "")) miles *= KM_TO_MI;
  // HAE reports duration in seconds; fall back to end - start.
  let seconds = typeof w.duration === "number" ? w.duration : null;
  if (seconds == null && w.start && w.end) seconds = (Date.parse(w.end) - Date.parse(w.start)) / 1000;
  const hr = qty(w.heartRate?.avg) ?? qty(w.avgHeartRate) ?? qty(w.heartRateAvg);
  if (!date || !miles || !seconds || miles < 0.5) continue;
  newRuns.push({
    date,
    name: /indoor|treadmill/i.test(w.name ?? "") ? "Treadmill run" : "Run",
    distance_mi: +miles.toFixed(2),
    moving_s: Math.round(seconds),
    avg_hr: hr != null ? Math.round(hr) : null,
  });
}
if (newRuns.length) {
  const existingRuns = JSON.parse(await readFile(RUNS_FILE, "utf8"));
  const priorRuns = existingRuns.sample ? [] : existingRuns.runs;
  // Same day and within a minute of the same duration counts as the same run.
  const same = (a, b) => a.date === b.date && Math.abs(a.moving_s - b.moving_s) < 60;
  const merged = [...priorRuns];
  for (const r of newRuns) if (!merged.some((p) => same(p, r))) merged.push(r);
  merged.sort((a, b) => a.date.localeCompare(b.date));
  await writeFile(
    RUNS_FILE,
    JSON.stringify(
      { source: !existingRuns.sample && existingRuns.source === "strava" ? "strava" : "apple-health", sample: false, updated: new Date().toISOString().slice(0, 10), runs: merged },
      null,
      2,
    ) + "\n",
  );
  console.log(`runs.json: ${merged.length} runs (${newRuns.length} in payload).`);
}

if (days.size === 0) {
  console.log("No body metrics in payload.");
  process.exit(0);
}
const existing = JSON.parse(await readFile(FILE, "utf8"));
const prior = existing.sample ? [] : existing.daily; // first real payload replaces the sample
const byDate = new Map(prior.map((d) => [d.date, d]));
for (const [date, day] of days) {
  const merged = { ...(byDate.get(date) ?? { date }) };
  for (const [k, v] of Object.entries(day)) {
    if (k === "date" || k.startsWith("__d_")) continue;
    merged[k] = +Number(v).toFixed(day[`__d_${k}`] ?? 1);
  }
  byDate.set(date, merged);
}
const daily = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));

await writeFile(
  FILE,
  JSON.stringify(
    { source: "health-auto-export", sample: false, updated: new Date().toISOString().slice(0, 10), daily },
    null,
    2,
  ) + "\n",
);
console.log(`body.json: ${daily.length} days (${days.size} updated).`);

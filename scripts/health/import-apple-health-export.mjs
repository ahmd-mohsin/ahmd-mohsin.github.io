/**
 * One-time backfill from the Apple Health "Export All Health Data" zip.
 *
 *   iPhone → Health app → profile picture (top right) → Export All Health Data
 *   AirDrop the export.zip to the Mac, then:
 *
 *   node scripts/health/import-apple-health-export.mjs ~/Downloads/export.zip
 *
 * Writes src/data/health/runs.json (running workouts) and body.json (daily
 * weight, body fat, resting HR, steps, active energy). Only daily summaries
 * are kept; routes, locations, and raw samples never leave this machine.
 *
 * The XML can be hundreds of MB, so it is streamed line by line with no
 * dependencies beyond Node and the system `unzip`.
 */
import { createReadStream } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

const RUNS = new URL("../../src/data/health/runs.json", import.meta.url);
const BODY = new URL("../../src/data/health/body.json", import.meta.url);
const KG_TO_LB = 2.2046226218;
const KM_TO_MI = 0.621371;

const input = process.argv[2];
if (!input) {
  console.error("usage: node scripts/health/import-apple-health-export.mjs <export.zip | export.xml>");
  process.exit(1);
}

// Stream the XML either straight from the file or out of the zip.
function openXml(path) {
  if (!path.endsWith(".zip")) return createReadStream(path, { encoding: "utf8" });
  const child = spawn("unzip", ["-p", path, "apple_health_export/export.xml"], { stdio: ["ignore", "pipe", "inherit"] });
  child.on("exit", (code) => { if (code) { console.error(`unzip exited with ${code}`); process.exit(1); } });
  child.stdout.setEncoding("utf8");
  return child.stdout;
}

const attr = (line, name) => {
  const m = line.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? m[1] : null;
};
const dayOf = (s) => (s ? s.slice(0, 10) : null);

/* ---- accumulators ---- */
// Point metrics: keep the latest sample per day.
const point = { weight_lb: new Map(), body_fat_pct: new Map(), resting_hr: new Map() };
// Count metrics: sum per day per source, then keep the largest source so the
// iPhone and the Watch are not double counted.
const counts = { steps: new Map(), active_kcal: new Map() };
const runs = [];

function addPoint(field, day, value) {
  if (day && Number.isFinite(value)) point[field].set(day, value);
}
function addCount(field, day, source, value) {
  if (!day || !Number.isFinite(value)) return;
  const bySource = counts[field].get(day) ?? new Map();
  bySource.set(source, (bySource.get(source) ?? 0) + value);
  counts[field].set(day, bySource);
}

let current = null; // open <Workout> being collected
let records = 0;

function handleRecord(line) {
  const type = attr(line, "type");
  if (!type) return;
  const day = dayOf(attr(line, "startDate"));
  const value = parseFloat(attr(line, "value"));
  const unit = attr(line, "unit");
  const source = attr(line, "sourceName") ?? "unknown";
  switch (type) {
    case "HKQuantityTypeIdentifierBodyMass":
      addPoint("weight_lb", day, unit === "kg" ? value * KG_TO_LB : value); break;
    case "HKQuantityTypeIdentifierBodyFatPercentage":
      addPoint("body_fat_pct", day, value <= 1 ? value * 100 : value); break;
    case "HKQuantityTypeIdentifierRestingHeartRate":
      addPoint("resting_hr", day, value); break;
    case "HKQuantityTypeIdentifierStepCount":
      addCount("steps", day, source, value); break;
    case "HKQuantityTypeIdentifierActiveEnergyBurned":
      addCount("active_kcal", day, source, unit === "kJ" ? value / 4.184 : value); break;
  }
  records++;
}

function startWorkout(line) {
  const type = attr(line, "workoutActivityType");
  if (type !== "HKWorkoutActivityTypeRunning") return;
  const durationUnit = attr(line, "durationUnit") ?? "min";
  const duration = parseFloat(attr(line, "duration"));
  const distUnit = attr(line, "totalDistanceUnit");
  const dist = parseFloat(attr(line, "totalDistance"));
  current = {
    date: dayOf(attr(line, "startDate")),
    name: "Run",
    moving_s: Number.isFinite(duration) ? Math.round(durationUnit === "min" ? duration * 60 : duration) : null,
    distance_mi: Number.isFinite(dist) ? (distUnit === "km" ? dist * KM_TO_MI : dist) : null,
    avg_hr: null,
  };
}

function workoutChild(line) {
  if (!current) return;
  if (line.includes("<WorkoutStatistics")) {
    const type = attr(line, "type");
    if (type === "HKQuantityTypeIdentifierHeartRate") {
      const avg = parseFloat(attr(line, "average"));
      if (Number.isFinite(avg)) current.avg_hr = Math.round(avg);
    } else if (type === "HKQuantityTypeIdentifierDistanceWalkingRunning" && current.distance_mi == null) {
      const sum = parseFloat(attr(line, "sum"));
      const unit = attr(line, "unit");
      if (Number.isFinite(sum)) current.distance_mi = unit === "km" ? sum * KM_TO_MI : sum;
    }
  } else if (line.includes("<MetadataEntry") && attr(line, "key") === "HKIndoorWorkout" && attr(line, "value") === "1") {
    current.name = "Treadmill run";
  }
}

function endWorkout() {
  if (current && current.date && current.moving_s && current.distance_mi && current.distance_mi >= 0.5) {
    runs.push({ ...current, distance_mi: +current.distance_mi.toFixed(2) });
  }
  current = null;
}

const rl = createInterface({ input: openXml(input), crlfDelay: Infinity });
for await (const raw of rl) {
  const line = raw.trim();
  if (line.startsWith("<Record ")) handleRecord(line);
  else if (line.startsWith("<Workout ")) {
    startWorkout(line);
    if (line.endsWith("/>")) endWorkout();
  } else if (line.startsWith("</Workout>")) endWorkout();
  else if (current) workoutChild(line);
}

/* ---- assemble daily rows ---- */
const days = new Set();
for (const m of Object.values(point)) for (const d of m.keys()) days.add(d);
for (const m of Object.values(counts)) for (const d of m.keys()) days.add(d);

const daily = Array.from(days).sort().map((date) => {
  const row = { date };
  for (const [field, m] of Object.entries(point)) {
    const v = m.get(date);
    row[field] = v == null ? null : +v.toFixed(field === "resting_hr" ? 0 : 1);
  }
  for (const [field, m] of Object.entries(counts)) {
    const bySource = m.get(date);
    row[field] = bySource ? Math.round(Math.max(...bySource.values())) : null;
  }
  return row;
});

runs.sort((a, b) => a.date.localeCompare(b.date));
const today = new Date().toISOString().slice(0, 10);

await writeFile(RUNS, JSON.stringify({ source: "apple-health", sample: false, updated: today, runs }, null, 2) + "\n");
await writeFile(BODY, JSON.stringify({ source: "apple-health", sample: false, updated: today, daily }, null, 2) + "\n");

console.log(`Parsed ${records.toLocaleString()} records.`);
console.log(`runs.json: ${runs.length} runs${runs.length ? ` (${runs[0].date} → ${runs[runs.length - 1].date})` : ""}.`);
console.log(`body.json: ${daily.length} days${daily.length ? ` (${daily[0].date} → ${daily[daily.length - 1].date})` : ""}.`);

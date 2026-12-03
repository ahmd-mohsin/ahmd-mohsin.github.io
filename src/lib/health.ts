/**
 * health.ts — data model and derived metrics for the Body page.
 *
 * Two JSON files under src/data/health are written by
 * scripts/health/ingest-health-export.mjs from a Health Auto Export file
 * (weekly, via `npm run health:publish`):
 *   runs.json   running workouts (Apple Watch; Strava optional)
 *   body.json   daily body metrics (Apple Health)
 * Both carry `sample: true` until the first real export is ingested.
 */

export interface Run {
  date: string; // YYYY-MM-DD
  name?: string;
  distance_mi: number;
  moving_s: number;
  avg_hr?: number | null;
}

export interface DayMetrics {
  date: string;
  weight_lb?: number | null;
  body_fat_pct?: number | null;
  resting_hr?: number | null;
  steps?: number | null;
  active_kcal?: number | null;
  /** Apple Watch VO₂ max estimate, ml/(kg·min). */
  vo2_max?: number | null;
  /** Hours asleep for the night ending on this date. */
  sleep_h?: number | null;
}

export interface RunsFile {
  source: string;
  sample?: boolean;
  updated: string;
  runs: Run[];
}

export interface BodyFile {
  source: string;
  sample?: boolean;
  updated: string;
  daily: DayMetrics[];
}

/** The running goal: 8 miles in under 60 minutes by the end of 2027. */
export const GOAL = {
  distanceMi: 8,
  timeS: 60 * 60,
  deadline: "2027-12-31",
  /** 7:30 per mile. */
  paceS: (60 * 60) / 8,
};

export const DAY_MS = 86400000;

export const fmtTime = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.round(s % 60);
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
    : `${m}:${String(sec).padStart(2, "0")}`;
};

/** Seconds per mile → "m:ss". */
export const fmtPace = (s: number) => fmtTime(s);

export const paceOf = (r: Run) => r.moving_s / r.distance_mi;

export function sortByDate<T extends { date: string }>(rows: T[]) {
  return [...rows].sort((a, b) => a.date.localeCompare(b.date));
}

export function sinceDays<T extends { date: string }>(rows: T[], days: number | null) {
  if (days === null || rows.length === 0) return rows;
  const end = Date.parse(rows[rows.length - 1].date + "T00:00:00Z");
  const start = end - (days - 1) * DAY_MS;
  return rows.filter((r) => Date.parse(r.date + "T00:00:00Z") >= start);
}

/** ISO week start (Monday) for grouping. */
export function weekStart(date: string) {
  const d = new Date(date + "T00:00:00Z");
  const dow = (d.getUTCDay() + 6) % 7;
  const monday = new Date(d.getTime() - dow * DAY_MS);
  return monday.toISOString().slice(0, 10);
}

export function weeklyMileage(runs: Run[]) {
  const byWeek = new Map<string, { week: string; miles: number; runs: number; seconds: number }>();
  for (const r of runs) {
    const w = weekStart(r.date);
    const cur = byWeek.get(w) ?? { week: w, miles: 0, runs: 0, seconds: 0 };
    cur.miles += r.distance_mi;
    cur.runs += 1;
    cur.seconds += r.moving_s;
    byWeek.set(w, cur);
  }
  return Array.from(byWeek.values())
    .sort((a, b) => a.week.localeCompare(b.week))
    .map((w) => ({ ...w, miles: +w.miles.toFixed(1) }));
}

/**
 * Best effort at the goal distance: the fastest run of at least 8 miles,
 * scaled to exactly 8 miles at that run's average pace. Null if no run has
 * reached the distance yet.
 */
export function bestGoalEffort(runs: Run[]) {
  const long = runs.filter((r) => r.distance_mi >= GOAL.distanceMi);
  if (long.length === 0) return null;
  const best = long.reduce((a, b) => (paceOf(a) <= paceOf(b) ? a : b));
  return { run: best, projectedS: paceOf(best) * GOAL.distanceMi };
}

export function longestRun(runs: Run[]) {
  if (runs.length === 0) return null;
  return runs.reduce((a, b) => (a.distance_mi >= b.distance_mi ? a : b));
}

/** Fastest average pace over any single run of at least `minMi` miles. */
export function bestPace(runs: Run[], minMi: number) {
  const eligible = runs.filter((r) => r.distance_mi >= minMi);
  if (eligible.length === 0) return null;
  return eligible.reduce((a, b) => (paceOf(a) <= paceOf(b) ? a : b));
}

/** Latest non-null value of a field and the earliest in the window, for "then → now". */
export function trend<K extends keyof DayMetrics>(rows: DayMetrics[], key: K) {
  const vals = rows.filter((r) => typeof r[key] === "number") as (DayMetrics & Record<K, number>)[];
  if (vals.length === 0) return null;
  return { first: vals[0], last: vals[vals.length - 1], count: vals.length };
}

/** Exponential moving average over a numeric field, skipping nulls. */
export function ema<T extends Record<string, unknown>>(rows: T[], key: keyof T, span: number, outKey: string) {
  const alpha = 2 / (span + 1);
  let prev: number | null = null;
  return rows.map((r) => {
    const v = r[key];
    if (typeof v === "number") prev = prev === null ? v : alpha * v + (1 - alpha) * prev;
    return { ...r, [outKey]: prev === null ? null : +prev.toFixed(2) };
  });
}

export function daysUntil(dateIso: string, from = new Date()) {
  return Math.max(0, Math.ceil((Date.parse(dateIso + "T00:00:00Z") - from.getTime()) / DAY_MS));
}

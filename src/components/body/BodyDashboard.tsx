"use client";

import { ReactNode, useMemo, useState } from "react";
import { Sprite, sprites } from "@/components/Sprite";
import runsFile from "@/data/health/runs.json";
import bodyFile from "@/data/health/body.json";
import {
  GOAL,
  type DayMetrics,
  type Run,
  type RunsFile,
  type BodyFile,
  bestGoalEffort,
  bestPace,
  daysUntil,
  fmtPace,
  fmtTime,
  longestRun,
  paceOf,
  sortByDate,
  weeklyMileage,
} from "@/lib/health";
import {
  ACCENT,
  ACCENT_MUTED,
  INK_SOFT,
  LINE,
  MUTED,
  type Point,
  Delta,
  LineChart,
  emaOf,
  longDate,
  pctDelta,
  shortDate,
  toMs,
  DAY_MS,
} from "./charts";

const runsData = runsFile as RunsFile;
const bodyData = bodyFile as BodyFile;

type Range = "W" | "M" | "ALL";
const RANGE_DAYS: Record<Range, number | null> = { W: 7, M: 30, ALL: null };
const RANGE_LABEL: Record<Range, string> = { W: "Week", M: "Month", ALL: "All" };

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function RangePills({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <div className="ui-sans flex flex-wrap gap-[3px]" role="group" aria-label="Chart time range">
      {(Object.keys(RANGE_LABEL) as Range[]).map((r) => {
        const active = r === value;
        return (
          <button
            key={r}
            onClick={() => onChange(r)}
            aria-pressed={active}
            className="text-[14px] px-[11px] py-[6px] rounded-[3px] transition-colors"
            style={{
              background: active ? INK_SOFT : "transparent",
              color: active ? "#f7f5ef" : MUTED,
            }}
          >
            {RANGE_LABEL[r]}
          </button>
        );
      })}
    </div>
  );
}

function Legend() {
  return (
    <div className="ui-sans mb-5 flex flex-wrap gap-x-4 gap-y-2 text-[14px]" style={{ color: MUTED }}>
      <span className="inline-flex items-center gap-[6px]">
        <span className="inline-block w-4 border-t" style={{ borderColor: ACCENT_MUTED }} /> Daily
      </span>
      <span className="inline-flex items-center gap-[6px]">
        <span className="inline-block w-4 border-t-2 border-dashed" style={{ borderColor: ACCENT }} /> 7-day trend
      </span>
    </div>
  );
}

type CardProps = {
  label: string;
  value: ReactNode;
  unit?: string;
  delta?: { pct: number | null; goodWhen: "up" | "down" };
  detail?: ReactNode;
  children: ReactNode;
};

function Card({ label, value, unit, delta, detail, children }: CardProps) {
  return (
    <div className="min-w-0 pt-3 border-t" style={{ borderColor: LINE }}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <h3 className="ui-sans text-[14px] font-normal m-0" style={{ color: MUTED }}>
          {label}
        </h3>
        {delta && <Delta pct={delta.pct} goodWhen={delta.goodWhen} />}
      </div>
      <p className="m-0 mt-1 text-[2.1rem] leading-[1.15] tracking-[-0.02em]" style={{ color: INK_SOFT }}>
        {value}
        {unit && (
          <small className="ui-sans text-[14px] ml-1 tracking-normal" style={{ color: MUTED }}>
            {unit}
          </small>
        )}
      </p>
      <div className="mt-3">{children}</div>
      {detail && (
        <p className="ui-sans m-0 mt-[7px] text-[14px] leading-[1.4]" style={{ color: MUTED }}>
          {detail}
        </p>
      )}
    </div>
  );
}

/**
 * Two columns of cards. When a `figure` is supplied (the running sprite,
 * when it arrives) it sits in a middle column with the cards on either
 * side, as on alibytes.com.
 */
function CardGrid({ cards, figure }: { cards: ReactNode[]; figure?: ReactNode }) {
  if (!figure) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">{cards}</div>;
  }
  const rows = Math.ceil(cards.length / 2);
  const ROW = ["lg:row-start-1", "lg:row-start-2", "lg:row-start-3", "lg:row-start-4", "lg:row-start-5"];
  const SPAN = ["", "lg:row-span-1", "lg:row-span-2", "lg:row-span-3", "lg:row-span-4", "lg:row-span-5"];
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_minmax(0,1fr)]">
      <div className={`order-first justify-self-center self-center sm:col-span-2 lg:order-none lg:col-span-1 lg:col-start-2 lg:row-start-1 ${SPAN[rows]}`}>
        {figure}
      </div>
      {cards.map((c, i) => (
        <div key={i} className={`min-w-0 ${i % 2 === 0 ? "lg:col-start-1" : "lg:col-start-3"} ${ROW[Math.floor(i / 2)]}`}>
          {c}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Data helpers                                                        */
/* ------------------------------------------------------------------ */

function series(rows: DayMetrics[], key: keyof DayMetrics): Point[] {
  return rows.filter((r) => typeof r[key] === "number").map((r) => ({ date: r.date, v: r[key] as number }));
}

const mean = (pts: Point[]) => (pts.length ? pts.reduce((s, p) => s + p.v, 0) / pts.length : null);

/**
 * Change across the window: last seven readings vs the seven before them
 * for dense series, otherwise the 7-point trend's endpoints, otherwise the
 * raw endpoints.
 */
function trendDelta(pts: Point[]) {
  if (pts.length < 2) return null;
  if (pts.length >= 14) return pctDelta(mean(pts.slice(-14, -7))!, mean(pts.slice(-7))!);
  const t = pts.length >= 7 ? emaOf(pts, 7) : pts;
  return pctDelta(t[0].v, t[t.length - 1].v);
}
const last = (pts: Point[]) => (pts.length ? pts[pts.length - 1] : null);
const fmt1 = (v: number) => v.toFixed(1);
const fmt0 = (v: number) => Math.round(v).toLocaleString();

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export function BodyDashboard() {
  const [range, setRange] = useState<Range>("M");

  const runsAll = useMemo(() => sortByDate(runsData.runs), []);
  const dailyAll = useMemo(() => sortByDate(bodyData.daily), []);

  // Window: ends on the last day with any data; starts `days` before (or at the first datum).
  const endDate = [dailyAll[dailyAll.length - 1]?.date, runsAll[runsAll.length - 1]?.date].filter(Boolean).sort().pop()!;
  const firstDate = [dailyAll[0]?.date, runsAll[0]?.date].filter(Boolean).sort()[0]!;
  const days = RANGE_DAYS[range];
  const startDate = days ? new Date(Math.max(toMs(endDate) - (days - 1) * DAY_MS, toMs(firstDate))).toISOString().slice(0, 10) : firstDate;
  const inWindow = <T extends { date: string }>(rows: T[]) => rows.filter((r) => r.date >= startDate && r.date <= endDate);

  const runs = inWindow(runsAll);
  const daily = inWindow(dailyAll);

  // Running
  const pacePts: Point[] = runs.map((r) => ({ date: r.date, v: paceOf(r) }));
  const distPts: Point[] = runs.map((r) => ({ date: r.date, v: r.distance_mi }));
  const weekly = weeklyMileage(runs);
  const weeklyPts: Point[] = weekly.map((w) => ({ date: w.week, v: w.miles }));
  const vo2 = series(daily, "vo2_max");
  const best8 = bestGoalEffort(runsAll);
  const best = bestPace(runsAll, 5) ?? bestPace(runsAll, 1);
  const longest = longestRun(runsAll);
  const lastRun = last(pacePts);

  // Body
  const weight = series(daily, "weight_lb");
  const fat = series(daily, "body_fat_pct");
  const rhr = series(daily, "resting_hr");
  const sleep = series(daily, "sleep_h");
  const steps = series(daily, "steps");
  const kcal = series(daily, "active_kcal");
  const weightAll = series(dailyAll, "weight_lb");
  const watchSince = dailyAll.find((d) => typeof d.resting_hr === "number")?.date;

  const isSample = runsData.sample || bodyData.sample;
  const updated = [runsData.updated, bodyData.updated].sort().pop()!;
  const chart = { start: startDate, end: endDate };

  const runningCards = [
    <Card
      key="pace"
      label="Pace"
      value={lastRun ? fmtPace(lastRun.v) : "—"}
      unit="/mi"
      delta={{ pct: trendDelta(pacePts), goodWhen: "down" }}
      detail={`Goal ${fmtPace(GOAL.paceS)} /mi${best ? ` · best ${fmtPace(paceOf(best))}` : ""}`}
    >
      <LineChart points={pacePts} {...chart} dots emaSpan={7} goal={GOAL.paceS} fmt={fmtPace} emptyText="No runs in this range" />
    </Card>,
    <Card
      key="dist"
      label="Distance per run"
      value={distPts.length ? Math.max(...distPts.map((p) => p.v)).toFixed(1) : "—"}
      unit="mi"
      delta={{ pct: trendDelta(distPts), goodWhen: "up" }}
      detail={`Goal ${GOAL.distanceMi} mi${longest ? ` · longest ${longest.distance_mi.toFixed(1)} mi` : ""}`}
    >
      <LineChart points={distPts} {...chart} dots emaSpan={7} fmt={fmt1} emptyText="No runs in this range" />
    </Card>,
    <Card
      key="weekly"
      label="Weekly miles"
      value={weeklyPts.length ? weeklyPts[weeklyPts.length - 1].v.toFixed(1) : "—"}
      unit="mi"
      delta={{ pct: trendDelta(weeklyPts), goodWhen: "up" }}
      detail={`${runs.length} run${runs.length === 1 ? "" : "s"} in range`}
    >
      <LineChart points={weeklyPts} {...chart} dots fmt={fmt1} emptyText="No runs in this range" />
    </Card>,
    <Card
      key="vo2"
      label="VO₂ max"
      value={last(vo2) ? fmt1(last(vo2)!.v) : "—"}
      unit="ml/kg/min"
      delta={{ pct: trendDelta(vo2), goodWhen: "up" }}
      detail="Apple Watch estimate"
    >
      <LineChart points={vo2} {...chart} dots={vo2.length < 10} emaSpan={7} fmt={fmt1} emptyText="No estimate yet" />
    </Card>,
  ];

  const bodyCards = [
    <Card
      key="weight"
      label="Weight"
      value={last(weight) ? fmt1(last(weight)!.v) : last(weightAll) ? fmt1(last(weightAll)!.v) : "—"}
      unit="lb"
      delta={{ pct: trendDelta(weight), goodWhen: "down" }}
      detail={
        weight.length > 1
          ? `${weight.length} weigh-ins`
          : last(weightAll)
            ? `Weighed ${shortDate(last(weightAll)!.date)}`
            : "No weigh-ins yet"
      }
    >
      <LineChart points={weight.length ? weight : weightAll.slice(-1)} {...chart} dots={weight.length < 10} emaSpan={7} fmt={fmt1} emptyText="No weigh-ins yet" />
    </Card>,
    <Card
      key="fat"
      label="Body fat"
      value={last(fat) ? fmt1(last(fat)!.v) : "—"}
      unit="%"
      delta={{ pct: trendDelta(fat), goodWhen: "down" }}
      detail={fat.length ? `${fat.length} measurements` : "Needs a smart scale, or a manual entry in Health"}
    >
      <LineChart points={fat} {...chart} dots={fat.length < 10} emaSpan={7} fmt={fmt1} emptyText="Not measured yet" />
    </Card>,
    <Card
      key="rhr"
      label="Resting heart rate"
      value={last(rhr) ? fmt0(last(rhr)!.v) : "—"}
      unit="bpm"
      delta={{ pct: trendDelta(rhr), goodWhen: "down" }}
      detail={last(rhr) ? `Recorded · ${shortDate(last(rhr)!.date)}` : undefined}
    >
      <LineChart points={rhr} {...chart} dots={rhr.length < 10} emaSpan={7} fmt={fmt0} emptyText="Watch not worn yet" />
    </Card>,
    <Card
      key="sleep"
      label="Sleep"
      value={last(sleep) ? fmt1(last(sleep)!.v) : "—"}
      unit="h"
      delta={{ pct: trendDelta(sleep), goodWhen: "up" }}
      detail={sleep.length ? `Average · ${sleep.length} night${sleep.length === 1 ? "" : "s"} · ${fmt1(mean(sleep)!)} h` : undefined}
    >
      <LineChart points={sleep} {...chart} dots={sleep.length < 10} emaSpan={7} goal={8} fmt={fmt1} emptyText="No sleep tracked yet" />
    </Card>,
    <Card
      key="steps"
      label="Steps"
      value={last(steps) ? fmt0(last(steps)!.v) : "—"}
      delta={{ pct: trendDelta(steps), goodWhen: "up" }}
      detail={steps.length ? `Average · ${steps.length} days · ${fmt0(mean(steps)!)}` : undefined}
    >
      <LineChart points={steps} {...chart} emaSpan={7} fmt={fmt0} />
    </Card>,
    <Card
      key="kcal"
      label="Active energy"
      value={last(kcal) ? fmt0(last(kcal)!.v) : "—"}
      unit="kcal"
      delta={{ pct: trendDelta(kcal), goodWhen: "up" }}
      detail={kcal.length ? `Average · ${kcal.length} days · ${fmt0(mean(kcal)!)} kcal` : undefined}
    >
      <LineChart points={kcal} {...chart} emaSpan={7} fmt={fmt0} />
    </Card>,
  ];

  return (
    <div>
      {isSample && (
        <p className="ui-sans text-[14px] italic mb-6" style={{ color: MUTED }}>
          Sample data — the Apple Watch export has not been ingested yet.
        </p>
      )}

      {/* Status line */}
      <div className="ui-sans flex items-baseline gap-[9px] text-[14px] py-3" style={{ color: MUTED }}>
        <span className="inline-block h-[5px] w-[5px] shrink-0 translate-y-[-1px] rounded-full" style={{ background: ACCENT }} />
        <span>
          Apple Watch · Updated {longDate(updated)}
          {watchSince ? ` · worn since ${shortDate(watchSince)}` : ""}
        </span>
      </div>

      {/* Toolbar */}
      <div className="mb-3 mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="ui-sans text-[14px] m-0" style={{ color: MUTED }}>
          {shortDate(startDate)} – {longDate(endDate)}
        </p>
        <RangePills value={range} onChange={setRange} />
      </div>
      <Legend />

      {/* Running */}
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 className="text-[1.5rem] font-semibold leading-tight m-0">Run 8 miles in under an hour</h2>
        <p className="ui-sans text-[14px] m-0 whitespace-nowrap" style={{ color: MUTED }}>
          {daysUntil(GOAL.deadline)} days left
        </p>
      </div>
      <p className="mb-7">
        That is {fmtPace(GOAL.paceS)} per mile held for eight miles.{" "}
        {best8
          ? `Best so far: ${fmtTime(best8.projectedS)} on ${shortDate(best8.run.date)}.`
          : longest
            ? `Longest run so far is ${longest.distance_mi.toFixed(1)} miles; the distance comes first, then the speed.`
            : "No runs logged yet."}
      </p>

      {/* TODO: pass figure={<Sprite sheet={sprites.running} … />} once a running sprite exists. */}
      <CardGrid cards={runningCards} />

      <hr className="rule my-12" />

      {/* Body */}
      <h2 className="text-[1.5rem] font-semibold leading-tight mb-2">A lean body and abs</h2>
      <p className="mb-7">
        Weight and body fat from the scale; resting heart rate, sleep, steps and energy from the Watch.
        The target is a lower body-fat percentage while keeping strength, not a number on the scale.
      </p>
      <p className="ui-sans text-[14px] -mt-4 mb-7">
        <a href="/body/gym/" className="link font-semibold">Open my gym log →</a>
        <span style={{ color: MUTED }}> The weekly plan, exercise demos and set logging I use at the gym.</span>
      </p>

      <CardGrid
        cards={bodyCards}
        figure={<Sprite sheet={sprites.benchPress} width={180} label="Pixel-art me, bench pressing with a drink in reach" />}
      />

      <hr className="rule my-12" />

      {/* Recent runs */}
      <h2 className="text-[1.5rem] font-semibold leading-tight mb-4">Recent runs</h2>
      <RecentRuns runs={runsAll.slice(-8).reverse()} />

      <p className="ui-sans text-[14px] mt-10" style={{ color: MUTED }}>
        Runs from {runsData.source === "strava" ? "Strava" : "the Apple Watch"}; body metrics from Apple Health. Daily
        summaries only; nothing here identifies a location.
      </p>
    </div>
  );
}

function RecentRuns({ runs }: { runs: Run[] }) {
  if (runs.length === 0) return <p className="meta">No runs logged yet.</p>;
  return (
    <table className="w-full">
      <thead>
        <tr className="ui-sans text-[14px] text-left" style={{ color: MUTED }}>
          <th className="font-normal pb-2">Date</th>
          <th className="font-normal pb-2 text-right">Miles</th>
          <th className="font-normal pb-2 text-right">Time</th>
          <th className="font-normal pb-2 text-right">Pace</th>
          <th className="font-normal pb-2 text-right hidden sm:table-cell">Avg HR</th>
        </tr>
      </thead>
      <tbody className="text-[0.95rem]">
        {runs.map((r) => (
          <tr key={r.date + r.moving_s} className="border-t" style={{ borderColor: LINE }}>
            <td className="py-1.5">
              {shortDate(r.date)}
              {r.name && (
                <span className="ui-sans block pr-3 text-[14px] sm:ml-2 sm:inline" style={{ color: MUTED }}>
                  {r.name}
                </span>
              )}
            </td>
            <td className="py-1.5 text-right">{r.distance_mi.toFixed(1)}</td>
            <td className="py-1.5 text-right">{fmtTime(r.moving_s)}</td>
            <td className="py-1.5 text-right">{fmtPace(paceOf(r))}</td>
            <td className="py-1.5 text-right hidden sm:table-cell">{r.avg_hr ?? "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

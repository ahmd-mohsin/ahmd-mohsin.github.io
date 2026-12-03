"use client";

/**
 * Minimal SVG charts for the Body page, in the style of alibytes.com:
 * a thin line, a soft gradient underneath, a dashed moving-average, two
 * date labels at the ends, and a crosshair on hover. No axes, no grid.
 */

import { useEffect, useId, useRef, useState } from "react";

export const ACCENT = "#8b6539";
export const ACCENT_MUTED = "#b49a78";
export const INK_SOFT = "#5f5142";
export const MUTED = "#756d62";
export const LINE = "#D4CBBB";
export const PAPER = "#EFE6D5";
export const GOOD = "#2f704e";
export const BAD = "#b04b40";

export type Point = { date: string; v: number };

export const DAY_MS = 86400000;
export const toMs = (iso: string) => Date.parse(iso + "T00:00:00Z");

export const shortDate = (iso: string) =>
  new Date(toMs(iso)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const longDate = (iso: string) =>
  new Date(toMs(iso)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Exponential moving average over `span` points. */
export function emaOf(points: Point[], span: number): Point[] {
  const a = 2 / (span + 1);
  let prev: number | null = null;
  return points.map((p) => {
    prev = prev === null ? p.v : a * p.v + (1 - a) * prev;
    return { date: p.date, v: prev };
  });
}

function useWidth<T extends HTMLElement>(fallback = 320) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(40, e.contentRect.width)));
    ro.observe(el);
    setW(Math.max(40, el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

type LineChartProps = {
  points: Point[];
  /** Window for the x-axis; defaults to the data's own extent. */
  start?: string;
  end?: string;
  height?: number;
  /** Draw a dashed moving average (span in points). */
  emaSpan?: number;
  /** Horizontal dashed target line. */
  goal?: number;
  /** Put a marker on every point (for sparse series like runs). */
  dots?: boolean;
  /** Show min/max value labels on the left. */
  valueLabels?: boolean;
  fmt?: (v: number) => string;
  emptyText?: string;
};

export function LineChart({
  points,
  start,
  end,
  height = 84,
  emaSpan,
  goal,
  dots = false,
  valueLabels = false,
  fmt = (v) => String(Math.round(v)),
  emptyText = "No data yet",
}: LineChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const gradId = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);

  const padX = dots ? 6 : 2;
  const padTop = 8;
  const padBottom = 6;

  if (points.length === 0) {
    return (
      <div ref={ref} className="w-full" style={{ height }}>
        <p className="ui-sans text-[10px] mt-6" style={{ color: MUTED }}>{emptyText}</p>
      </div>
    );
  }

  const ema = emaSpan && points.length >= 3 ? emaOf(points, emaSpan) : null;
  // The window never starts before this metric's first reading, so a series
  // that began recently (a new Watch) still fills the card.
  const startIso = start && start > points[0].date ? start : points[0].date;
  const endIso = end && end > points[points.length - 1].date ? end : points[points.length - 1].date;
  const x0 = toMs(startIso);
  const x1 = toMs(endIso);
  const span = Math.max(x1 - x0, DAY_MS);
  const single = points.length === 1;
  const xs = (d: string) => (single ? width / 2 : padX + ((toMs(d) - x0) / span) * (width - 2 * padX));

  const vals = [...points.map((p) => p.v), ...(ema ? ema.map((p) => p.v) : []), ...(goal != null ? [goal] : [])];
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  if (hi - lo < 1e-9) {
    lo -= 1;
    hi += 1;
  }
  const padV = (hi - lo) * 0.08;
  lo -= padV;
  hi += padV;
  const ys = (v: number) => padTop + (1 - (v - lo) / (hi - lo)) * (height - padTop - padBottom);

  const path = (pts: Point[]) => pts.map((p, i) => `${i ? "L" : "M"}${xs(p.date).toFixed(1)},${ys(p.v).toFixed(1)}`).join(" ");
  const linePath = path(points);
  const areaPath =
    points.length > 1
      ? `${linePath} L${xs(points[points.length - 1].date).toFixed(1)},${height - padBottom} L${xs(points[0].date).toFixed(1)},${height - padBottom} Z`
      : null;

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    let best = 0;
    let bestD = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(xs(p.date) - mx);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    setHover(best);
  };

  const h = hover != null ? points[hover] : null;
  const hx = h ? xs(h.date) : 0;
  const hoverLeft = hx > width / 2;

  return (
    <div ref={ref} className="w-full">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block overflow-visible cursor-crosshair"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        role="img"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT} stopOpacity={0.18} />
            <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
          </linearGradient>
        </defs>

        {goal != null && (
          <line x1={padX} x2={width - padX} y1={ys(goal)} y2={ys(goal)} stroke={ACCENT_MUTED} strokeWidth={1} strokeDasharray="2 4" />
        )}
        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        <path d={linePath} fill="none" stroke={ACCENT_MUTED} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
        {ema && <path d={path(ema)} fill="none" stroke={ACCENT} strokeWidth={2} strokeDasharray="4 3" strokeLinecap="round" strokeLinejoin="round" />}
        {(dots || points.length === 1) &&
          points.map((p) => <circle key={p.date + p.v} cx={xs(p.date)} cy={ys(p.v)} r={2.6} fill={PAPER} stroke={ACCENT} strokeWidth={1.3} />)}

        {valueLabels && (
          <>
            <text x={padX} y={padTop - 1} className="ui-sans" fontSize={9} fill={MUTED}>{fmt(hi - padV)}</text>
          </>
        )}

        {h && (
          <g pointerEvents="none">
            <line x1={hx} x2={hx} y1={padTop - 4} y2={height - padBottom} stroke={ACCENT_MUTED} strokeWidth={1} strokeDasharray="2 3" />
            <circle cx={hx} cy={ys(h.v)} r={3.2} fill={ACCENT} stroke={PAPER} strokeWidth={2} />
            <text
              x={hoverLeft ? hx - 6 : hx + 6}
              y={padTop + 2}
              textAnchor={hoverLeft ? "end" : "start"}
              className="ui-sans"
              fontSize={10}
              fill={INK_SOFT}
            >
              {fmt(h.v)}
              <tspan fill={MUTED}> · {shortDate(h.date)}</tspan>
            </text>
          </g>
        )}
      </svg>
      <div className="ui-sans flex justify-between text-[9px] mt-1" style={{ color: MUTED }}>
        {single ? (
          <span className="mx-auto">{shortDate(points[0].date)}</span>
        ) : (
          <>
            <span>{shortDate(startIso)}</span>
            <span>{shortDate(endIso)}</span>
          </>
        )}
      </div>
    </div>
  );
}

/** Signed percentage change, formatted like "+2.5%". */
export function pctDelta(from: number, to: number) {
  if (!from) return null;
  return ((to - from) / Math.abs(from)) * 100;
}

export function Delta({ pct, goodWhen }: { pct: number | null; goodWhen: "up" | "down" }) {
  if (pct == null || !isFinite(pct) || Math.abs(pct) < 0.05) return null;
  const up = pct > 0;
  const good = goodWhen === "up" ? up : !up;
  return (
    <span className="ui-sans text-[11px] whitespace-nowrap" style={{ color: good ? GOOD : BAD }}>
      {up ? "↑" : "↓"} {up ? "+" : "−"}
      {Math.abs(pct).toFixed(1)}%
    </span>
  );
}

"use client";

import { useEffect, useRef } from "react";

/*
 * Cover animation for the Writing pages. A flat field of small monospace characters flickers, with the
 * odd glitch streak. Each text row is one agent episode laid out over time. Stretches where the model
 * generates show in bold cardinal, and stretches spent in tool calls show in bold dark grey. Episodes sweep
 * in from left to right when the cover scrolls into view, starting from the bottom row. The pointer's
 * horizontal position shifts the emphasis between generation and tool calls, the pointer leaves a short
 * erasing trail, and a click sends a ripple through the field. Pauses off screen. Draws the finished state,
 * with no motion, under prefers-reduced-motion.
 */

const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789{}[]()<>=+-_*/#:;.,|~^$%&@";
const COLOR = { noise: "#9a9488", gen: "#8c1515", tool: "#2e2d29" };
const CELL_W = 7, CELL_H = 12, FONT_PX = 10, TRAIL_R = 40, RING_W = 26, RING_SPEED = 520;

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

type Episode = { start: number; end: number; gen: [number, number][]; tool: [number, number][] };

export function RolloutField({ seed = "writing", label = "Animated field of agent episodes: generation in red, tool calls in dark grey" }: { seed?: string; label?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current, box = wrap.current;
    if (!el || !box) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const rnd = mulberry32(hash(seed));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

    let W = 0, H = 0, cols = 0, rows = 0, n = 0;
    let chars: string[] = [], alt: string[] = [];
    let kind = new Uint8Array(0), thresh = new Float32Array(0), cellT = new Float32Array(0), heat = new Float32Array(0), hide = new Float32Array(0);
    let episodes: Episode[] = [];
    let introStart = -1, intro = reduce ? 1e9 : 0, mix = 0.5, visible = false, raf = 0, flick = 0, hot = new Set<number>();
    const rings: { x: number; y: number; t0: number }[] = [];
    let last: [number, number] | null = null;

    const buildEpisodes = () => {
      episodes = Array.from({ length: rows }, (_, i) => {
        const depth = rows > 1 ? i / (rows - 1) : 1;
        const start = rnd() * 0.04;
        const end = Math.min(1, start + 0.1 + 0.82 * Math.pow(depth, 1.35) * (0.75 + rnd() * 0.35));
        const gen: [number, number][] = [], tool: [number, number][] = [];
        let t = start, g = true;
        while (t < end) {
          const len = g ? 0.012 + rnd() * 0.05 : 0.006 + rnd() * 0.035;
          const seg: [number, number] = [t, Math.min(end, t + len)];
          (g ? gen : tool).push(seg);
          t = seg[1]; g = !g;
        }
        return { start, end, gen, tool };
      });
    };
    const classify = () => {
      kind = new Uint8Array(n); thresh = new Float32Array(n); cellT = new Float32Array(n);
      for (let r = 0; r < rows; r++) {
        const ep = episodes[r];
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c, t0 = c / cols, t1 = (c + 1) / cols;
          const over = (a: number, b: number) => Math.max(0, Math.min(b, t1) - Math.max(a, t0));
          const cover = over(ep.start, ep.end) / (t1 - t0);
          if (cover >= 0.5) {
            const g = ep.gen.reduce((s, [a, b]) => s + over(a, b), 0), tl = ep.tool.reduce((s, [a, b]) => s + over(a, b), 0);
            kind[i] = g >= tl ? 1 : 2;
          }
          thresh[i] = rnd(); cellT[i] = t0;
        }
      }
    };
    const resize = () => {
      W = box.clientWidth;
      H = Math.round(Math.min(480, Math.max(240, W * 0.46)));
      const dpr = window.devicePixelRatio || 1;
      el.width = Math.round(W * dpr); el.height = Math.round(H * dpr);
      el.style.width = `${W}px`; el.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(20, Math.round(W / CELL_W)); rows = Math.max(8, Math.floor(H / CELL_H)); n = cols * rows;
      chars = Array.from({ length: n }, () => (Math.random() < 0.12 ? " " : glyph()));
      alt = Array.from({ length: n }, glyph);
      heat = new Float32Array(n); hide = Float32Array.from({ length: n }, () => 0.35 + 0.6 * Math.random()); hot = new Set();
      buildEpisodes(); classify();
    };

    // time up to which row r is revealed during the intro sweep, bottom rows first
    const revealed = (now: number, r: number) => {
      const ep = episodes[r];
      if (intro >= 1e8) return ep.end;
      const delay = ((rows - 1 - r) / Math.max(1, rows - 1)) * 1400;
      return ep.start + easeOut(clamp01((now - delay) / 900)) * (ep.end - ep.start);
    };
    const shown = (vis: number, th: number) => clamp01((vis - 0.75 * th) / 0.25) >= 0.5;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.textBaseline = "top";
      const genVis = Math.min(1, 2 * (1 - mix)), toolVis = Math.min(1, 2 * mix);
      const cw = W / cols, ch = H / rows;
      const buckets: number[][] = [[], [], []];
      for (let i = 0; i < n; i++) {
        if (heat[i] > hide[i]) continue;
        const r = Math.floor(i / cols);
        let k = 0;
        if (kind[i] && cellT[i] < revealed(intro, r) && shown(kind[i] === 1 ? genVis : toolVis, thresh[i])) k = kind[i];
        const chr = k && chars[i] === " " ? alt[i] : chars[i];
        if (chr !== " ") buckets[k].push(i);
      }
      [COLOR.noise, COLOR.gen, COLOR.tool].forEach((col, k) => {
        ctx.fillStyle = col;
        ctx.globalAlpha = k ? 1 : 0.55;
        ctx.font = `${k ? "700 " : ""}${FONT_PX}px 'JetBrains Mono', ui-monospace, Menlo, monospace`;
        for (const i of buckets[k]) {
          const chr = k && chars[i] === " " ? alt[i] : chars[i];
          ctx.fillText(chr, (i % cols) * cw, Math.floor(i / cols) * ch + 1);
        }
      });
      ctx.globalAlpha = 1;
    };

    const warm = (i: number, v: number) => {
      if (v <= heat[i]) return;
      if (heat[i] < 0.2) { chars[i] = glyph(); alt[i] = glyph(); }
      heat[i] = v; hot.add(i);
    };
    const splash = (x: number, y: number) => {
      const cw = W / cols, ch = H / rows;
      const c0 = Math.max(0, Math.floor((x - TRAIL_R) / cw)), c1 = Math.min(cols - 1, Math.floor((x + TRAIL_R) / cw));
      const r0 = Math.max(0, Math.floor((y - TRAIL_R) / ch)), r1 = Math.min(rows - 1, Math.floor((y + TRAIL_R) / ch));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const v = 1 - Math.hypot((c + 0.5) * cw - x, (r + 0.5) * ch - y) / TRAIL_R;
        if (v > 0) warm(r * cols + c, v);
      }
    };

    let lastFrame = 0;
    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      if (introStart < 0) introStart = now;
      if (intro < 1e8) intro = now - introStart;
      const dt = lastFrame ? Math.min(4, (now - lastFrame) / 16.7) : 1;
      lastFrame = now;
      const decay = Math.pow(0.94, dt);
      hot.forEach((i) => { heat[i] *= decay; if (heat[i] < 0.03) { heat[i] = 0; hot.delete(i); } });
      const cw = W / cols, ch = H / rows, maxR = Math.hypot(W, H) + RING_W;
      for (let k = rings.length - 1; k >= 0; k--) {
        const ring = rings[k], rad = ((now - ring.t0) / 1000) * RING_SPEED;
        if (rad > maxR) { rings.splice(k, 1); continue; }
        const fall = 1 - (rad / maxR) * 0.6;
        for (let i = 0; i < n; i++) {
          const d = Math.abs(Math.hypot(((i % cols) + 0.5) * cw - ring.x, (Math.floor(i / cols) + 0.5) * ch - ring.y) - rad);
          const v = (1 - d / RING_W) * fall;
          if (v > 0) warm(i, v);
        }
      }
      if (now - flick > 60) {
        flick = now;
        for (let k = 0, m = Math.round(0.035 * n); k < m; k++) chars[Math.floor(Math.random() * n)] = Math.random() < 0.1 ? " " : glyph();
        if (Math.random() < 0.2) {
          const len = Math.round(8 + 36 * Math.random()), at = Math.floor(Math.random() * n), blank = Math.random() < 0.35;
          for (let k = 0; k < len && at + k < n; k++) chars[at + k] = blank ? " " : glyph();
        }
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !visible || reduce) return;
      mix = clamp01(e.clientX / window.innerWidth);
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < -TRAIL_R || y < -TRAIL_R || x > W + TRAIL_R || y > H + TRAIL_R) { last = null; return; }
      const steps = last ? Math.max(1, Math.ceil(Math.hypot(x - last[0], y - last[1]) / (TRAIL_R / 3))) : 1;
      for (let s = 1; s <= steps; s++) { const t = s / steps; splash(last ? last[0] + (x - last[0]) * t : x, last ? last[1] + (y - last[1]) * t : y); }
      last = [x, y];
      kick();
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !visible || reduce) return;
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > W || y > H) return;
      rings.push({ x, y, t0: performance.now() });
      kick();
    };

    resize();
    draw();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduce) kick();
      if (visible && reduce) draw();
    }, { threshold: 0.05 });
    io.observe(box);
    const ro = new ResizeObserver(() => { const w = box.clientWidth; if (w && w !== W) { resize(); draw(); } });
    ro.observe(box);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onDown);
    };
  }, [seed]);

  return (
    <div ref={wrap} className="my-8" role="img" aria-label={label}>
      <canvas ref={canvas} className="block" />
    </div>
  );
}

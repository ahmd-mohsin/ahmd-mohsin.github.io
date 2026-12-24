"use client";

import { useEffect, useRef } from "react";

/*
 * Pixel-art Hoover Tower that follows the visitor's local time. It renders at 180 pixels tall and any width,
 * scales up with hard pixels, and redraws at 12 frames per second. The sky, light and lamps come from the
 * clock: sunrise at 6:00, sunset at 18:00, lit windows, a glowing belfry and stars at night. Clouds, birds
 * and people move in real time. Pauses off screen. Draws one still frame under prefers-reduced-motion.
 */

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const toHex = (a: number[]) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const mix = (a: string, b: string, t: number) => { t = clamp(t, 0, 1); const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
const shade = (c: string, f: number) => (f >= 0 ? mix(c, "#ffffff", f) : mix(c, "#000000", -f));
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const bay = (x: number, y: number) => { x = Math.floor(x); y = Math.floor(y); return (BAYER[((y % 4) + 4) % 4][((x % 4) + 4) % 4] + 0.5) / 16; };
const h2 = (x: number, y: number, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function rng(s: number) { return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

const H = 180, SCALE = 2;

export function HooverScene({ towerAt = 0.68, className = "" }: { towerAt?: number; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current, box = wrap.current;
    if (!el || !box) return;
    const g = el.getContext("2d");
    if (!g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, img: ImageData | null = null, buf: Uint8ClampedArray = new Uint8ClampedArray(0);
    let raf = 0, last = 0, visible = true, TX = 0;
    const r0 = rng(7);
    const stars = Array.from({ length: 260 }, () => [r0(), r0() * 120, r0()]);
    const lit = Array.from({ length: 96 }, () => r0() < 0.5);
    const t0 = performance.now();

    const P = (x: number, y: number, c: string | RGB) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const col = typeof c === "string" ? hex(c) : c; const i = (y * W + x) * 4; buf[i] = col[0]; buf[i + 1] = col[1]; buf[i + 2] = col[2]; buf[i + 3] = 255; };
    const R = (x: number, y: number, w: number, h: number, c: string) => { const col = hex(c); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) { const i = (yy * W + xx) * 4; buf[i] = col[0]; buf[i + 1] = col[1]; buf[i + 2] = col[2]; buf[i + 3] = 255; } };
    const get = (x: number, y: number): RGB => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return [0, 0, 0]; const i = (y * W + x) * 4; return [buf[i], buf[i + 1], buf[i + 2]]; };
    const tint = (x: number, y: number, c: string, a: number) => { const o = get(x, y), t = hex(c); P(x, y, o.map((v, i) => v + (t[i] - v) * a) as RGB); };
    const grad = (y0: number, h: number, stops: string[], steps = 14) => {
      const cols = Array.from({ length: steps }, (_, k) => { const t = (k / (steps - 1)) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(t)); return hex(mix(stops[i], stops[i + 1], t - i)); });
      for (let y = 0; y < h; y++) { const t = (y / Math.max(1, h - 1)) * (steps - 1), i = Math.floor(t), f = t - i; for (let x = 0; x < W; x++) P(x, y0 + y, cols[Math.min(steps - 1, f > bay(x, y0 + y) ? i + 1 : i)]); }
    };
    const disc = (cx: number, cy: number, r: number, c: string) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) P(cx + x, cy + y, c); };
    const glow = (cx: number, cy: number, r: number, c: string, a: number) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d < 1) { const k = (1 - d) * (1 - d) * a; if (k > bay(cx + x, cy + y) * 0.35) tint(cx + x, cy + y, c, k); } } };

    const cloud = (x: number, y: number, w: number, top: string, under: string) => {
      [[0, 0, w * 0.22], [w * 0.22, -w * 0.08, w * 0.26], [w * 0.48, -w * 0.02, w * 0.22], [w * 0.7, 0.02 * w, w * 0.17]].forEach(([dx, dy, r]) => {
        for (let yy = -r; yy <= r * 0.55; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) P(x + dx + xx, y + dy + yy * 0.7, yy > r * 0.15 ? under : yy > -r * 0.2 && bay(x + dx + xx, y + yy) < 0.5 ? under : top);
      });
    };
    const palm = (x: number, y: number, h: number, s: number, sway: number, night: number) => {
      const L = (c: string) => mix(c, "#1a1a2c", night * 0.75), tw = Math.max(1, Math.round(s * 0.22));
      for (let i = 0; i < h; i++) { const bend = Math.sin((i / h) * 1.2) * h * 0.04 + sway * (i / h) ** 2 * 2; for (let k = -tw; k <= tw; k++) { const dia = (((i + k * 2) % 4) + 4) % 4 < 2; P(x + bend + k, y - i, L(k > tw * 0.3 ? "#5e4430" : dia ? "#8a6a48" : "#755a3c")); } }
      const top = [x + Math.sin(1.2) * h * 0.04 + sway * 2, y - h];
      const frond = (a: number, len: number, base: string, dead: boolean) => {
        for (let q = 0; q <= len; q += 0.5) {
          const k = q / len, px = top[0] + Math.cos(a) * q + sway * k * 3, py = top[1] + Math.sin(a) * q * 0.8 + (q * q) / (len * (dead ? 0.8 : 1.15));
          P(px, py, L(k > 0.75 ? shade(base, 0.1) : base));
          const lf = s > 6 ? Math.round((1 - k * 0.6) * s * 0.13) : 0;
          if (lf > 0 && Math.floor(q * 2) % 2 === 0) { const nx = -Math.sin(a), ny = Math.cos(a) * 0.8; for (const sd of [-1, 1]) for (let m = 1; m <= lf; m++) P(px + nx * m * sd + Math.cos(a) * m * 0.4, py + ny * m * sd + m * 0.45, L(sd > 0 ? shade(base, -0.18) : shade(base, 0.06))); }
        }
      };
      for (let f = 0; f < 6; f++) frond(Math.PI * (f < 3 ? 0.62 + f * 0.08 : 0.38 - (f - 3) * 0.08), s * 0.55, "#8a7448", true);
      const n = Math.max(12, Math.round(12 + s * 0.5)), greens = ["#2f6b34", "#3d7d3c", "#285c2e", "#45873f"];
      for (let f = 0; f < n; f++) frond(-Math.PI * 1.06 + (f / (n - 1)) * Math.PI * 1.12 + Math.sin(f * 3.1) * 0.08, s * (0.78 + 0.22 * Math.sin(f * 1.7 + 1)), greens[f % 4], false);
    };
    const oak = (x: number, y: number, r: number, night: number) => {
      const L = (c: string) => mix(c, "#141c20", night * 0.75);
      for (let i = 0; i < r * 0.7; i++) for (let k = -1; k <= 1; k++) P(x + k + Math.sin(i * 0.4), y - i, L(k === 1 ? "#3e3024" : "#5a4632"));
      [[0, -r * 1.05, r * 0.75], [-r * 0.6, -r * 0.8, r * 0.6], [r * 0.6, -r * 0.85, r * 0.62], [-r * 0.25, -r * 1.35, r * 0.55], [r * 0.3, -r * 1.3, r * 0.5]].forEach(([dx, dy, rr]) => {
        for (let yy = -rr; yy <= rr; yy++) for (let xx = -rr; xx <= rr; xx++) {
          if ((xx * xx + yy * yy) / (rr * rr) > 1) continue;
          const px = x + dx + xx, py = y + dy + yy, n = h2(Math.round(px), Math.round(py), 3);
          let col = yy < -rr * 0.3 && xx < 0 ? "#5c8a46" : yy > rr * 0.3 ? "#2e5230" : "#467238";
          if (n > 0.85) col = shade(col, 0.12); else if (n < 0.12) col = shade(col, -0.18);
          P(px, py, L(col));
        }
      });
    };
    const person = (x: number, y: number, f: number, shirt: string, dir: number, bag: string | null, night: number) => {
      const L = (c: string) => mix(c, "#1a1a2c", night * 0.7);
      R(x, y - 13, 3, 3, L("#e2b48e")); R(x, y - 14, 3, 1, L("#2d2220")); P(x + (dir > 0 ? 0 : 2), y - 13, L("#2d2220"));
      R(x - 1, y - 10, 5, 5, L(shirt)); if (bag) R(x + (dir > 0 ? -2 : 4), y - 10, 2, 4, L(bag));
      const s = f % 4, a = [0, 1, 2, 1][s], b = [2, 1, 0, 1][s];
      R(x - 1 + a * 0.5, y - 5, 2, 5, L("#34405a")); R(x + 1 + b * 0.5, y - 5, 2, 5, L("#2a3448"));
    };

    // scenery placed around the tower so the band can be any width
    let extras: { kind: "oak" | "palm"; x: number; size: number }[] = [];
    const layout = () => {
      const r = rng(31); extras = [];
      for (let x = TX - 170; x > -40; x -= 44 + r() * 30) extras.push({ kind: r() < 0.55 ? "oak" : "palm", x, size: r() });
      for (let x = TX + 172; x < W + 40; x += 44 + r() * 30) extras.push({ kind: r() < 0.55 ? "oak" : "palm", x, size: r() });
    };
    const resize = () => {
      const cssW = box.clientWidth;
      W = Math.max(200, Math.ceil(cssW / SCALE));
      el.width = W; el.height = H;
      el.style.width = `${W * SCALE}px`; el.style.height = `${H * SCALE}px`;
      img = g.createImageData(W, H); buf = img.data;
      TX = Math.round(W < 420 ? W / 2 : W * towerAt);
      layout();
    };

    const draw = (t: number) => {
      const now = new Date(), hours = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
      const p = (((hours - 6) / 24) % 1 + 1) % 1;
      const e = p < 0.5 ? Math.sin((p / 0.5) * Math.PI) : -Math.sin(((p - 0.5) / 0.5) * Math.PI);
      const N = clamp((0.1 - e) / 0.35, 0, 1), S = clamp(1 - Math.abs(e) / 0.35, 0, 1) * (1 - N * 0.5), D = clamp(e / 0.4, 0, 1);
      const lt = (c: string) => mix(mix(c, "#ffb37a", S * 0.28), "#262646", N * 0.72);
      const sky = [mix(mix("#3a86d4", "#3f3a78", S), "#050a1e", N), mix(mix("#78b6e8", "#d9675a", S), "#0f1838", N), mix(mix("#c9e8f8", "#ffc380", S), "#272a52", N)];
      grad(0, 152, sky);
      stars.forEach(([x, y, b]) => { if (N > 0.2 && Math.sin(t * 2.5 + b * 40) > -0.4) P(x * W, y, mix(sky[0], b > 0.85 ? "#ffffff" : "#d8d6f0", N * (0.4 + b * 0.6))); });
      const ax = W * 0.1 + ((p % 0.5) / 0.5) * W * 0.8, ay = 140 - Math.abs(e) * 118;
      if (e > -0.04) { glow(ax, ay, 22, "#fff2c0", 0.55); disc(ax, ay, 6, "#fff6d0"); disc(ax, ay, 4, "#fffbe8"); }
      else { glow(ax, ay, 16, "#cfd6ff", 0.25); disc(ax, ay, 6, "#efeede"); disc(ax + 3, ay - 1, 5, mix(sky[0], sky[1], 0.3)); }
      for (let k = 0; k < Math.ceil(W / 110); k++) cloud(((t * (2 + (k % 3)) + k * 137) % (W + 120)) - 60, 16 + ((k * 23) % 40), 34 + ((k * 17) % 28), lt(mix("#ffffff", "#ffd9b8", S)), lt(mix("#dfe9f2", "#e0806a", S)));
      for (let x = 0; x < W; x++) { const y1 = 116 + Math.sin(x * 0.025) * 5 + Math.sin(x * 0.07 + 1) * 3; R(x, y1, 1, 152 - y1, lt(mix("#7f9cb2", "#9a7486", S))); }
      for (let x = 0; x < W; x++) { const y2 = 128 + Math.sin(x * 0.03 + 2) * 4 + Math.sin(x * 0.09) * 2; R(x, y2, 1, 152 - y2, lt(mix("#6c8a7a", "#7a6a6a", S))); }
      for (let x = 0; x < W; x++) { const n = h2(x, 1, 9), top = 134 - n * 6 - Math.sin(x * 0.2) * 2; R(x, top, 1, 152 - top, lt(n > 0.5 ? "#3e6236" : "#365830")); }
      // Hoover Institution wings
      const stone = "#e6d6ae", stoneD = "#c7b386";
      [[TX - 90, 66], [TX + 24, 66]].forEach(([x0, w]) => {
        R(x0, 116, w, 36, lt(stone)); R(x0, 113, w, 3, lt("#b54b32")); R(x0, 112, w, 1, lt("#8a3622")); R(x0, 116, w, 1, lt("#a8442c"));
        for (let x = x0 + 4; x < x0 + w - 4; x += 8) for (const y of [121, 136]) { const on = N > 0.4 && lit[(x - TX + 200 + y) % 96]; R(x, y, 4, 8, on ? "#ffd27e" : lt("#5d4d3a")); P(x, y, lt(stone)); P(x + 3, y, lt(stone)); if (on) glow(x + 2, y + 4, 6, "#ffcf80", 0.25 * N); }
        R(x0, 148, w, 4, lt(stoneD));
      });
      // tower
      const cx = TX;
      R(cx - 17, 62, 34, 90, lt(stone)); R(cx - 17, 62, 4, 90, lt(shade(stone, 0.12))); R(cx + 13, 62, 4, 90, lt(stoneD)); R(cx + 6, 62, 7, 90, lt(shade(stone, -0.06)));
      for (let k = 0; k < 9; k++) { const y = 70 + k * 9; [-9, -2, 5].forEach((dx, j) => { const on = N > 0.35 && lit[k * 3 + j]; R(cx + dx, y, 3, 6, on ? "#ffd889" : lt("#56473a")); if (on) glow(cx + dx + 1, y + 3, 5, "#ffcf80", 0.2 * N); }); R(cx - 11, y + 7, 22, 1, lt(stoneD)); }
      R(cx - 21, 46, 42, 16, lt(shade(stone, 0.05))); R(cx - 21, 44, 42, 2, lt("#fff2d2")); R(cx - 23, 43, 46, 1, lt(stoneD)); R(cx + 16, 46, 5, 16, lt(stoneD));
      [-12, 0, 12].forEach((dx) => {
        const x = cx + dx;
        for (let y = 48; y < 59; y++) { const hw = y < 51 ? Math.round(Math.sqrt(Math.max(0, 9 - (51 - y) ** 2))) : 3; R(x - hw, y, hw * 2, 1, N > 0.4 ? mix("#3a2a20", "#ffbf6a", N * 0.8) : lt("#2f2620")); }
        const bell = N > 0.4 ? "#7a4a1a" : lt("#6a5a3a"); R(x - 1, 52, 2, 3, bell); P(x - 2, 55, bell); P(x + 1, 55, bell);
        if (N > 0.4) glow(x, 53, 10, "#ffc36a", 0.35 * N);
      });
      for (let x = cx - 20; x < cx + 20; x += 3) R(x, 60, 1, 2, lt(stoneD));
      for (let y = 22; y <= 43; y++) {
        const hw = Math.round(19 * Math.sqrt(Math.max(0, 1 - ((43 - y) / 21) ** 2)));
        for (let x = -hw; x < hw; x++) { const rib = [-0.66, -0.33, 0, 0.33, 0.66].some((f) => Math.abs(x - f * hw) < 0.6); let col = y % 2 ? "#bd553b" : "#a8472f"; if (x < -hw * 0.3) col = shade(col, 0.12); if (x > hw * 0.45) col = shade(col, -0.18); if (rib) col = shade(col, -0.25); P(cx + x, y, lt(col)); }
      }
      R(cx - 5, 13, 10, 9, lt(stone)); R(cx + 3, 13, 2, 9, lt(stoneD)); R(cx - 2, 15, 2, 5, N > 0.4 ? "#ffcf7a" : lt("#4a3d30")); R(cx - 6, 12, 12, 1, lt("#fff2d2"));
      for (let y = 8; y < 12; y++) { const hw = 12 - y; R(cx - hw, y, hw * 2, 1, lt("#b04a30")); }
      R(cx - 1, 4, 2, 4, lt("#c8a04a")); P(cx - 1, 3, lt("#ffe08a"));
      R(cx - 24, 146, 48, 6, lt(stoneD)); R(cx - 28, 152, 56, 2, lt("#d8c79c")); R(cx - 32, 154, 64, 2, lt("#cbb98e"));
      // lawn and path
      for (let y = 152; y < H; y++) for (let x = 0; x < W; x++) { const band = Math.floor((x + (y - 152) * 0.4) / 14) % 2; P(x, y, lt(band ? (bay(x, y) < 0.3 ? "#5f9447" : "#679c4e") : bay(x, y) < 0.3 ? "#57893f" : "#5c8f44")); }
      for (let y = 156; y < H; y++) { const u = (y - 156) / (H - 156), hw = 12 + u * 34; for (let x = -hw; x < hw; x++) P(cx + x, y, lt(Math.abs(x) > hw - 1.5 ? "#b8a37a" : bay(cx + x, y) < 0.25 ? "#d6c49c" : "#dccaa2")); }
      // trees
      palm(TX - 104, 150, 66, 18, Math.sin(t * 1.3), N); palm(TX + 106, 150, 72, 19, Math.sin(t * 1.3 + 1), N);
      extras.forEach((x, i) => (x.kind === "oak" ? oak(x.x, 172 + (i % 3) * 3, 14 + x.size * 12, N) : palm(x.x, 152 + (i % 2) * 4, 50 + x.size * 30, 14 + x.size * 6, Math.sin(t * 1.3 + i), N)));
      oak(TX - 134, 172, 24, N); oak(TX + 136, 174, 26, N); oak(TX - 56, 160, 12, N); oak(TX + 60, 160, 13, N);
      [TX - 42, TX + 42].forEach((x) => { R(x, 134, 2, 22, lt("#2e2e34")); R(x - 2, 131, 6, 4, N > 0.3 ? "#fff0c0" : lt("#3e3e46")); if (N > 0.3) { glow(x + 1, 133, 16, "#ffd98a", 0.55 * N); glow(x + 1, 158, 14, "#ffcf7a", 0.25 * N); } });
      [{ o: 0, v: 0.05, shirt: "#8c1515", bag: "#3a3a3a" }, { o: 0.45, v: -0.04, shirt: "#e8e4da", bag: null }, { o: 0.75, v: 0.035, shirt: "#2e5a88", bag: "#7a5a3a" }].forEach((w, i) => {
        const u = (((w.o + t * w.v) % 1) + 1) % 1; person(cx - 6 + i * 6 + u * (i - 1) * 8, 160 + u * 20, Math.floor(t * 6 + i), w.shirt, w.v > 0 ? 1 : -1, w.bag, N);
      });
      if (D > 0.2) for (let b = 0; b < 4; b++) { const bx = ((t * 18 + b * 53) % (W + 60)) - 30, by = 40 + b * 8 + Math.sin(t * 2 + b) * 3, up = Math.floor(t * 6 + b) % 2; P(bx, by, "#262634"); P(bx - 1, by - up, "#262634"); P(bx + 1, by - up, "#262634"); P(bx - 2, by - up * 2 + 1, "#262634"); P(bx + 2, by - up * 2 + 1, "#262634"); }
      if (img) g.putImageData(img, 0, 0);
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      if (now - last >= 1000 / 12) { last = now; draw((now - t0) / 1000); }
      raf = requestAnimationFrame(loop);
    };
    resize();
    draw(4);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduce && !raf) raf = requestAnimationFrame(loop); }, { threshold: 0 });
    io.observe(box);
    const ro = new ResizeObserver(() => { resize(); draw((performance.now() - t0) / 1000); });
    ro.observe(box);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [towerAt]);

  return (
    <div ref={wrap} className={`overflow-hidden ${className}`} aria-hidden="true">
      <canvas ref={canvas} className="block" style={{ imageRendering: "pixelated" }} />
    </div>
  );
}

// Figures for the project page of "Teaching Agents to Code Reliably" (ICLR 2027).
// Concept figures are illustrations. Data figures use numbers from the paper (arXiv 2610.03984)
// or from the public OpenReview discussion, as each caption on the page states.
// Writes src/components/papers/tacr/figs.generated.ts. Pass a folder as argv[2] to also write preview.html there.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));

// ---------- theme ----------
const C = { surf: '#fffdf8', ink: '#282e29', muted: '#657066', faint: '#8a9186', rule: '#dce1d5', grid: '#e8ebe3', axis: '#9aa196',
  good: '#3d644b', goodSoft: '#dfe9dc', bad: '#b5653d', badSoft: '#f3e1d6', sage: '#73957b', teal: '#3f6f6a', plum: '#7d5a7a', ochre: '#b2873a', blue: '#4f7391', base: '#a3a99f' };
const POL = { Base: C.base, SFT: C.sage, RL: C.good };
const CLS = { boundary: C.teal, value: C.plum, logic: C.ochre, control: C.blue, effect: '#8a5a3c' };
const SERIF = "'EB Garamond', Georgia, serif";
const SANS = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, Menlo, monospace";

// ---------- helpers ----------
const p = x => (+x).toFixed(1);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function T(x, y, s, o = {}) {
  let a = `x="${p(x)}" y="${p(y)}" font-size="${o.s || 13}"`;
  if (o.a) a += ` text-anchor="${o.a}"`;
  if (o.c) a += ` fill="${o.c}"`;
  if (o.w) a += ` font-weight="${o.w}"`;
  if (o.i) a += ' font-style="italic"';
  if (o.sans) a += ` font-family="${SANS}"`;
  if (o.mono) a += ` font-family="${MONO}"`;
  if (o.op) a += ` opacity="${o.op}"`;
  if (o.rot) a += ` transform="rotate(${o.rot} ${p(x)} ${p(y)})"`;
  return `<text ${a}>${s}</text>`;
}
const wrap = (x, y, lines, o = {}) => lines.map((l, i) => T(x, y + i * (o.lh || 15), l, o)).join('');
function head(x, y, ang, c, h = 8) {
  const ca = Math.cos(ang), sa = Math.sin(ang), bx = x - h * ca, by = y - h * sa, nx = x - h * 0.6 * ca, ny = y - h * 0.6 * sa, px = -sa * h * 0.4, py = ca * h * 0.4;
  return `<path d="M${p(x)},${p(y)}L${p(bx + px)},${p(by + py)}L${p(nx)},${p(ny)}L${p(bx - px)},${p(by - py)}Z" fill="${c}"/>`;
}
function A(x1, y1, x2, y2, o = {}) {
  const c = o.c || C.ink, w = o.w || 1.3, h = o.h || (6 + w * 1.6), ang = Math.atan2(y2 - y1, x2 - x1);
  return `<g${o.op ? ` opacity="${o.op}"` : ''}><line x1="${p(x1)}" y1="${p(y1)}" x2="${p(x2 - h * 0.6 * Math.cos(ang))}" y2="${p(y2 - h * 0.6 * Math.sin(ang))}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>${head(x2, y2, ang, c, h)}</g>`;
}
function QA(x1, y1, cx, cy, x2, y2, o = {}) {
  const c = o.c || C.ink, w = o.w || 1.3, h = o.h || (6 + w * 1.6), ang = Math.atan2(y2 - cy, x2 - cx);
  return `<g${o.op ? ` opacity="${o.op}"` : ''}><path d="M${p(x1)},${p(y1)}Q${p(cx)},${p(cy)} ${p(x2 - h * 0.6 * Math.cos(ang))},${p(y2 - h * 0.6 * Math.sin(ang))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>${head(x2, y2, ang, c, h)}</g>`;
}
function PA(pts, o = {}) {
  const c = o.c || C.ink, w = o.w || 1.3, h = o.h || (6 + w * 1.6);
  const [xa, ya] = pts[pts.length - 2], [xb, yb] = pts[pts.length - 1], ang = Math.atan2(yb - ya, xb - xa);
  const q = pts.slice(0, -1).concat([[xb - h * 0.6 * Math.cos(ang), yb - h * 0.6 * Math.sin(ang)]]);
  return `<polyline points="${q.map(([x, y]) => `${p(x)},${p(y)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>` + head(xb, yb, ang, c, h);
}
const R_ = (x, y, w, h, o = {}) => `<rect x="${p(x)}" y="${p(y)}" width="${p(Math.max(0, w))}" height="${p(Math.max(0, h))}" rx="${o.r ?? 4}" fill="${o.f || 'none'}"${o.s ? ` stroke="${o.s}"` : ''}${o.sw ? ` stroke-width="${o.sw}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const L_ = (x1, y1, x2, y2, c = C.rule, o = {}) => `<line x1="${p(x1)}" y1="${p(y1)}" x2="${p(x2)}" y2="${p(y2)}" stroke="${c}" stroke-width="${o.w || 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.cap ? ' stroke-linecap="round"' : ''}/>`;
const Ci = (x, y, r, o = {}) => `<circle cx="${p(x)}" cy="${p(y)}" r="${r}" fill="${o.f || 'none'}"${o.s ? ` stroke="${o.s}"` : ''}${o.sw ? ` stroke-width="${o.sw}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" font-family="${SERIF}" fill="${C.ink}">${body}</svg>`;
const check = (x, y, c = C.good, s = 1) => `<path d="M${p(x - 5 * s)},${p(y)} l${p(3.5 * s)},${p(4 * s)} l${p(7 * s)},${p(-9 * s)}" fill="none" stroke="${c}" stroke-width="${2 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
const cross = (x, y, c = C.bad, s = 1) => `<path d="M${p(x - 4.5 * s)},${p(y - 4.5 * s)} l${p(9 * s)},${p(9 * s)} M${p(x + 4.5 * s)},${p(y - 4.5 * s)} l${p(-9 * s)},${p(9 * s)}" stroke="${c}" stroke-width="${2 * s}" stroke-linecap="round"/>`;
function file(x, y, w, h, name, o = {}) {
  const f = 9;
  let s = `<path d="M${p(x)},${p(y)} h${p(w - f)} l${f},${f} v${p(h - f)} h${p(-w)}Z" fill="${o.f || C.surf}" stroke="${o.s || C.axis}" stroke-width="${o.sw || 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/><path d="M${p(x + w - f)},${p(y)} v${f} h${f}" fill="none" stroke="${o.s || C.axis}" stroke-width="${o.sw || 1}"/>`;
  s += T(x + 10, y + h / 2 + 4, name, { s: o.fs || 11.5, mono: 1, c: o.c || C.ink });
  return s;
}
function agent(x, y, r, c, label) {
  let s = Ci(x, y, r, { f: mix(C.surf, c, 0.12), s: c, sw: 1.6 });
  s += R_(x - r * 0.45, y - r * 0.32, r * 0.9, r * 0.62, { f: C.surf, s: c, sw: 1.2, r: 3 });
  s += Ci(x - r * 0.18, y - r * 0.02, 2.2, { f: c }) + Ci(x + r * 0.18, y - r * 0.02, 2.2, { f: c });
  s += L_(x, y - r * 0.32, x, y - r * 0.55, c, { w: 1.2 }) + Ci(x, y - r * 0.6, 2.4, { f: c });
  if (label) s += T(x, y + r + 18, label, { a: 'middle', s: 13, c, w: 600 });
  return s;
}
function axes(x0, y0, w, h, xr, yr, o = {}) {
  const X = v => x0 + (v - xr[0]) / (xr[1] - xr[0]) * w, Y = v => y0 + h - (v - yr[0]) / (yr[1] - yr[0]) * h;
  let s = '';
  (o.yt || []).forEach(v => { s += L_(x0, Y(v), x0 + w, Y(v), C.grid) + T(x0 - 7, Y(v) + 4, o.yf ? o.yf(v) : v, { a: 'end', s: 10.5, c: C.muted, sans: 1 }); });
  (o.xt || []).forEach(v => { s += T(X(v), y0 + h + 16, o.xf ? o.xf(v) : v, { a: 'middle', s: 10.5, c: C.muted, sans: 1 }); });
  s += L_(x0, y0 + h, x0 + w, y0 + h, C.axis);
  if (o.xl) s += T(x0 + w / 2, y0 + h + 36, o.xl, { a: 'middle', s: 12.5, c: C.muted });
  if (o.yl) s += T(x0 - 2, y0 - 12, o.yl, { s: 12.5, c: C.muted });
  return { s, X, Y };
}
const key = (x, y, items) => { let s = '', xx = x; items.forEach(([t, c, shape]) => { s += shape === 'line' ? L_(xx, y - 4, xx + 16, y - 4, c, { w: 2.4, cap: 1 }) : R_(xx, y - 9, 10, 10, { f: c, r: 2 }); s += T(xx + (shape === 'line' ? 22 : 15), y, t, { s: 12, c: C.muted }); xx += (shape === 'line' ? 30 : 22) + t.length * 6.2; }); return s; };

const figs = {};
const add = (id, w, h, body, label) => { figs[id] = svg(w, h, body, label); };

// ===================== TEASER =====================
{
  const W = 1100, H = 420; let s = '';
  // panel A
  s += T(20, 30, 'Where the agent looks', { s: 17, w: 600 });
  const files = [['lib/ascii.py', 'where the error shows'], ['lib/utils.py', 'the real defect'], ['lib/core.py', ''], ['tests/test_utils.py', '']];
  const fx = 200, fw = 150, fh = 34, fy = i => 86 + i * 62;
  files.forEach(([n, note], i) => {
    s += file(fx, fy(i), fw, fh, n, { s: i === 1 ? C.good : C.axis, sw: i === 1 ? 1.6 : 1, f: i === 1 ? mix(C.surf, C.good, 0.06) : C.surf });
    if (note) s += T(fx + fw / 2, fy(i) + fh + 13, note, { a: 'middle', s: 11.5, i: 1, c: i === 1 ? C.good : C.muted });
  });
  s += agent(78, 196, 30, C.bad, 'base agent');
  [-30, -12, 6, 24].forEach((d, k) => { s += QA(108, 196 + d * 0.4, 150, 110 + d, fx - 2, fy(0) + 10 + k * 4.5, { c: C.bad, w: 1.5, op: 0.9 }); });
  s += cross(fx - 22, fy(0) - 6, C.bad, 0.9);
  s += T(78, 262, 'every attempt edits', { a: 'middle', s: 12, c: C.muted }) + T(78, 277, 'the same file', { a: 'middle', s: 12, c: C.muted });
  s += agent(470, 196, 30, C.good, '');
  s += T(492, 252, 'trained agent', { a: 'middle', s: 13, c: C.good, w: 600 });
  s += QA(432, 186, 400, 110, fx + fw + 2, fy(0) + 17, { c: C.axis, w: 1.3, dash: '4 3' }) + T(398, 112, 'read', { s: 11.5, c: C.muted, i: 1 });
  s += QA(432, 192, 395, 172, fx + fw + 2, fy(1) + 12, { c: C.good, w: 2 }) + QA(432, 200, 392, 188, fx + fw + 2, fy(1) + 24, { c: C.good, w: 2 });
  s += T(388, 166, 'edit', { s: 11.5, c: C.good, i: 1 });
  s += QA(432, 206, 398, 238, fx + fw + 2, fy(2) + 17, { c: C.axis, w: 1.3, dash: '4 3' });
  s += QA(440, 222, 440, 300, fx + fw + 2, fy(3) + 17, { c: C.plum, w: 1.5 }) + T(372, 318, 'reproduce', { s: 11.5, c: C.plum, i: 1 });
  s += check(fx + fw + 26, fy(1) - 5, C.good, 1);
  s += L_(20, 340, 520, 340, C.rule);
  s += T(20, 366, 'Distinct edit locations across eight samples', { s: 13, c: C.muted });
  [['base', '1.41', C.bad, 20], ['trained', '1.98', C.good, 270]].forEach(([t, v, c, x]) => { s += T(x, 400, v, { s: 26, w: 600, c, sans: 1 }) + T(x + 62, 398, t, { s: 13.5, c: C.muted }); });
  // panel B
  const bx = 580;
  s += L_(560, 20, 560, 400, C.rule);
  s += T(bx, 30, 'How the agent checks its patch', { s: 17, w: 600 });
  s += R_(bx, 56, 150, 72, { f: C.surf, s: C.axis });
  s += T(bx + 10, 74, "agent's patch", { s: 11.5, c: C.muted, i: 1 });
  s += R_(bx + 8, 82, 134, 14, { f: C.badSoft, r: 2 }) + T(bx + 12, 93, '- if c in BAD:', { s: 10.5, mono: 1, c: C.bad });
  s += R_(bx + 8, 100, 134, 14, { f: C.goodSoft, r: 2 }) + T(bx + 12, 111, '+ if c in BAD-{"|"}:', { s: 10.5, mono: 1, c: C.good });
  s += A(bx + 156, 92, bx + 196, 92, { c: C.muted });
  s += R_(bx + 200, 56, 300, 72, { f: mix(C.surf, C.ochre, 0.07), s: C.ochre });
  s += T(bx + 212, 76, 'harness makes eight subtly wrong versions', { s: 12.5, c: C.ochre, w: 600 });
  const hx = i => bx + 218 + i * 34, vx = i => bx + 160 + i * 32;
  for (let i = 0; i < 8; i++) { s += file(hx(i), 88, 26, 26, '', { s: C.ochre, f: C.surf }) + T(hx(i) + 13, 106, `V${i + 1}`, { a: 'middle', s: 10, sans: 1, c: C.ochre, w: 600 }); }
  const rowY = [196, 266];
  const rows = [['a shallow test', '“the error is gone”', [0]], ['the trained test', 'checks the required outputs', [0, 1, 2, 3, 4, 5, 6, 7]]];
  for (let i = 0; i < 8; i++) s += T(vx(i) + 13, 168, `V${i + 1}`, { a: 'middle', s: 10.5, sans: 1, c: C.muted });
  rows.forEach(([t, sub, kills], r) => {
    const y = rowY[r], c = r ? C.good : C.bad;
    s += T(bx, y - 4, t, { s: 13.5, w: 600, c }) + T(bx, y + 12, sub, { s: 12, i: 1, c: C.muted });
    for (let i = 0; i < 8; i++) {
      const k = kills.includes(i);
      s += R_(vx(i), y - 16, 26, 26, { f: k ? C.goodSoft : C.badSoft, r: 4 });
      s += k ? check(vx(i) + 13, y - 2, C.good, 0.8) : Ci(vx(i) + 13, y - 3, 5, { s: C.bad, sw: 1.6 });
    }
    s += T(bx + 512, y + 2, r ? 'catches all 8' : 'misses 7 of 8', { a: 'end', s: 13, w: 600, c });
  });
  s += Ci(vx(0) + 4, 330, 5, { s: C.bad, sw: 1.6 }) + T(vx(0) + 14, 334, 'a wrong version survives', { s: 11.5, c: C.muted });
  s += check(vx(5) - 2, 331, C.good, 0.8) + T(vx(5) + 10, 334, 'caught by an assertion', { s: 11.5, c: C.muted });
  s += T(bx, 376, 'The reward pays the test for each wrong version it catches,', { s: 13, c: C.muted });
  s += T(bx, 394, 'and splits that pay among the assertions that catch it.', { s: 13, c: C.muted });
  add('teaser', W, H, s, 'A base agent edits the same wrong file while the trained agent finds the real defect, and a trained test catches all eight wrong variants of a patch');
}

// ===================== COVERAGE VS SELECTION =====================
{
  const W = 940, H = 330; let s = '';
  const panel = (x0, title, chips, pick, color, nums) => {
    let q = T(x0, 26, title, { s: 15, w: 600, c: color });
    chips.forEach(([loc, ok], i) => {
      const x = x0 + (i % 4) * 104, y = 46 + Math.floor(i / 4) * 46;
      q += R_(x, y, 94, 34, { f: ok ? C.goodSoft : C.badSoft, s: i === pick ? C.ink : 'none', sw: 1.6, r: 5 });
      q += T(x + 9, y + 21, loc, { s: 11, mono: 1, c: ok ? C.good : C.bad });
      q += ok ? check(x + 80, y + 17, C.good, 0.75) : cross(x + 80, y + 17, C.bad, 0.7);
    });
    q += A(x0 + 204, 146, x0 + 204, 172, { c: C.muted });
    q += R_(x0 + 134, 176, 140, 34, { f: C.surf, s: C.axis, r: 17 }) + T(x0 + 204, 198, 'the agent’s own tests', { a: 'middle', s: 12.5 });
    q += A(x0 + 204, 214, x0 + 204, 240, { c: C.muted });
    const [loc, ok] = chips[pick];
    q += R_(x0 + 157, 244, 94, 34, { f: ok ? C.goodSoft : C.badSoft, s: C.ink, sw: 1.6, r: 5 }) + T(x0 + 166, 265, loc, { s: 11, mono: 1, c: ok ? C.good : C.bad }) + (ok ? check(x0 + 237, 261, C.good, 0.75) : cross(x0 + 237, 261, C.bad, 0.7));
    q += T(x0 + 270, 266, 'returned', { s: 12.5, i: 1, c: C.muted });
    q += T(x0, 308, `correct candidate exists ${nums[0]}`, { s: 13, c: C.muted }) + T(x0 + 230, 308, `correct one returned ${nums[1]}`, { s: 13, c: C.muted });
    return q;
  };
  const base = [['ascii.py', 0], ['ascii.py', 0], ['ascii.py', 0], ['utils.py', 1], ['ascii.py', 0], ['ascii.py', 0], ['core.py', 0], ['ascii.py', 0]];
  const tr = [['utils.py', 1], ['ascii.py', 0], ['utils.py', 1], ['core.py', 0], ['utils.py', 1], ['ascii.py', 0], ['utils.py', 0], ['io.py', 0]];
  s += panel(20, 'Base agent, eight attempts', base, 1, C.bad, ['46.7%', '33.5%']);
  s += L_(470, 14, 470, 316, C.rule);
  s += panel(500, 'Trained agent, eight attempts', tr, 4, C.good, ['60.7%', '50.5%']);
  add('coverage', W, H, s, 'Coverage asks whether any of eight candidates is correct; selection asks whether the agent returns a correct one');
}

// ===================== THREE FAILURES =====================
{
  const W = 1080, H = 340; let s = '';
  const px = [20, 380, 740];
  // (a)
  s += T(px[0], 26, 'Attempts return to one site', { s: 15, w: 600 });
  ['lib/ascii.py', 'lib/utils.py', 'lib/core.py'].forEach((n, i) => { s += file(px[0] + 160, 56 + i * 52, 150, 32, n, { s: i ? C.axis : C.bad, sw: i ? 1 : 1.6 }); });
  s += agent(px[0] + 40, 120, 24, C.bad);
  [0, 1, 2, 3].forEach(k => { s += QA(px[0] + 64, 112 + k * 5, px[0] + 110, 66 + k * 6, px[0] + 158, 64 + k * 5, { c: C.bad, w: 1.4 }); });
  s += T(px[0] + 166, 47, '4 attempts', { s: 11.5, c: C.bad, i: 1 });
  s += T(px[0], 252, '1.10', { s: 34, w: 600, c: C.bad, sans: 1 }) + wrap(px[0] + 84, 238, ['distinct locations across four', 'attempts with self-verification'], { s: 13, c: C.muted, lh: 16 });
  s += wrap(px[0], 296, ['Extra samples land on the same', 'site and add no coverage.'], { s: 13, lh: 16 });
  // (b)
  s += L_(px[1] - 20, 14, px[1] - 20, 320, C.rule);
  s += T(px[1], 26, 'Different methods solve different issues', { s: 15, w: 600 });
  const cx = px[1] + 82, cy = 118;
  const pal = [C.teal, C.plum, C.ochre, C.blue, C.sage, C.bad, '#8a5a3c', C.good];
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; s += Ci(cx + 26 * Math.cos(a), cy + 26 * Math.sin(a), 30, { f: pal[k], op: 0.16 }) + Ci(cx + 26 * Math.cos(a), cy + 26 * Math.sin(a), 30, { s: pal[k], sw: 1, op: 0.7 }); }
  s += T(cx, cy + 74, 'eight method preambles', { a: 'middle', s: 12, c: C.muted, i: 1 });
  const bars = [['eight samples of one method', 46.8, C.base], ['union of eight methods', 61.0, C.good]];
  bars.forEach(([t, v, c], i) => { const y = 66 + i * 52; s += T(px[1] + 170, y, t, { s: 12.5, c: C.muted }) + R_(px[1] + 170, y + 7, 150 * v / 70, 16, { f: c, r: 2 }) + T(px[1] + 176 + 150 * v / 70, y + 20, `${v.toFixed(1)}%`, { s: 13, w: 600, sans: 1 }); });
  s += T(px[1] + 170, 172, 'issues with a correct fix, of 500', { s: 11.5, c: C.muted, i: 1 });
  s += wrap(px[1], 252, ['The agent can fix many more issues', 'than any one strategy finds. Selection', 'limits performance more than generation.'], { s: 13, lh: 16 });
  // (c)
  s += L_(px[2] - 20, 14, px[2] - 20, 320, C.rule);
  s += T(px[2], 26, 'Self-checks rarely change the patch', { s: 15, w: 600 });
  s += R_(px[2] + 20, 64, 92, 34, { f: C.surf, s: C.axis, r: 5 }) + T(px[2] + 66, 86, 'patch', { a: 'middle', s: 13 });
  s += R_(px[2] + 200, 64, 92, 34, { f: C.surf, s: C.axis, r: 5 }) + T(px[2] + 246, 86, 'self-audit', { a: 'middle', s: 13 });
  s += QA(px[2] + 112, 70, px[2] + 156, 40, px[2] + 198, 70, { c: C.muted }) + QA(px[2] + 200, 94, px[2] + 156, 128, px[2] + 114, 94, { c: C.bad, dash: '4 3' });
  s += T(px[2] + 156, 140, 'no code change', { a: 'middle', s: 12, c: C.bad, i: 1 });
  s += T(px[2], 200, '78 to 85%', { s: 28, w: 600, c: C.bad, sans: 1 }) + T(px[2], 222, 'of audit passes change no code', { s: 13, c: C.muted });
  s += wrap(px[2], 262, ['A test written for one’s own patch shares', 'the patch’s mistake. Self-verification', 'costs the most per solved issue (1,029 steps).'], { s: 13, lh: 16 });
  add('failures', W, H, s, 'Three failure behaviours: attempts revisit one site, methods solve complementary issues, self-checks rarely change the patch');
}

// ===================== DIAGNOSTIC SCATTER (Table 1) =====================
{
  const W = 860, H = 400; let s = '';
  const ax = axes(90, 40, 640, 290, [100, 1300], [35, 55], { xt: [200, 400, 600, 800, 1000, 1200], xf: v => v.toLocaleString('en-US'), yt: [35, 40, 45, 50, 55], yf: v => v + '%', xl: 'agent-steps per solved issue (lower is cheaper)', yl: 'issues resolved, of 500' });
  s += ax.s;
  const pts = [['Self-verification', 1029, 36.8, 'r'], ['One attempt', 219, 37.8, 'r'], ['Proactive location plan', 659, 42.0, 'L5'], ['Blind retry', 656, 42.6, 'L4'], ['Reactive edit bans', 606, 43.4, 'L3'], ['Independent retry', 591, 44.2, 'L2'], ['Reactive location bans', 585, 45.0, 'L1'], ['Eight samples', 1179, 46.8, 'u'], ['Differential verification', 503, 52.8, 'dvs']];
  const Ls = { L1: 168, L2: 186, L3: 204, L4: 222, L5: 240 };
  pts.forEach(([n, x, y, pos]) => {
    const X = ax.X(x), Y = ax.Y(y), dvs = pos === 'dvs';
    s += Ci(X, Y, dvs ? 8 : 5, { f: dvs ? C.good : mix(C.surf, C.ink, 0.45), s: C.surf, sw: 1.2 });
    if (pos === 'r') s += T(X + 10, Y + 4, `${n} ${y.toFixed(1)}%`, { s: 12, c: C.muted });
    else if (pos === 'u') s += T(X, Y - 12, `${n} ${y.toFixed(1)}%`, { s: 12, c: C.muted, a: 'end' });
    else if (dvs) s += T(X + 14, Y - 4, `Differential verification 52.8%`, { s: 14, w: 600, c: C.good }) + T(X + 14, Y + 13, '48.1% of the steps of eight samples', { s: 12, c: C.good, i: 1 });
    else { const ly = Ls[pos]; s += L_(X - 6, Y, 252, ly - 4, C.rule) + T(248, ly, `${n} ${y.toFixed(1)}%`, { s: 12, c: C.muted, a: 'end' }); }
  });
  add('diagnostic', W, H, s, 'Nine test-time procedures by cost and accuracy; differential verification is the most accurate at one of the lowest costs');
}

// ===================== DIFFERENTIAL VERIFICATION =====================
{
  const W = 1100, H = 450; let s = '';
  // middle: two trees
  s += T(330, 28, 'Run the agent’s reproduction twice', { s: 15, w: 600 });
  s += R_(400, 50, 140, 50, { f: C.surf, s: C.ink, r: 5 }) + T(470, 72, 'candidate patch', { a: 'middle', s: 13, w: 600 }) + T(470, 89, 'one location, one approach', { a: 'middle', s: 11, c: C.muted, i: 1 });
  const tree = (x, y, title, patched) => {
    let q = R_(x, y, 150, 108, { f: C.surf, s: C.axis, r: 6 }) + T(x + 75, y + 20, title, { a: 'middle', s: 13, w: 600 });
    q += T(x + 14, y + 42, 'repo/', { s: 11, mono: 1, c: C.muted }) + T(x + 26, y + 58, 'lib/utils.py', { s: 11, mono: 1 }) + T(x + 26, y + 74, 'repro.py', { s: 11, mono: 1, c: C.plum });
    q += patched ? R_(x + 112, y + 47, 30, 15, { f: C.goodSoft, r: 3 }) + T(x + 127, y + 58, 'fix', { a: 'middle', s: 10, sans: 1, c: C.good }) : R_(x + 104, y + 47, 40, 15, { f: C.grid, r: 3 }) + T(x + 124, y + 58, 'no fix', { a: 'middle', s: 10, sans: 1, c: C.muted });
    return q;
  };
  s += A(440, 104, 380, 146, { c: C.muted }) + A(500, 104, 560, 146, { c: C.muted });
  s += tree(300, 150, 'patched tree', true) + tree(490, 150, 'reverted tree', false);
  s += A(375, 262, 375, 290, { c: C.muted }) + A(565, 262, 565, 290, { c: C.muted });
  s += R_(320, 294, 110, 32, { f: C.goodSoft, r: 16 }) + check(345, 310, C.good, 0.8) + T(358, 315, 'passes', { s: 13, c: C.good });
  s += R_(510, 294, 110, 32, { f: C.badSoft, r: 16 }) + cross(535, 310, C.bad, 0.8) + T(548, 315, 'fails', { s: 13, c: C.bad });
  s += T(470, 356, 'The patch changed the behaviour', { a: 'middle', s: 13, w: 600, c: C.good }) + T(470, 373, 'that the reproduction measures.', { a: 'middle', s: 13, w: 600, c: C.good });
  // right: score rules
  const rx = 680;
  s += L_(660, 14, 660, 430, C.rule);
  s += T(rx, 28, 'Score each candidate, then decide', { s: 15, w: 600 });
  [['reverted', 0], ['patched', 70], ['score', 140], ['action', 196]].forEach(([t, dx]) => { s += T(rx + dx, 58, t, { s: 12, c: C.muted, i: 1 }); });
  const icon = (x, y, k) => k === 'p' ? check(x + 6, y, C.good, 0.8) : k === 'f' ? cross(x + 6, y, C.bad, 0.75) : T(x + 6, y + 5, '?', { a: 'middle', s: 15, c: C.muted, w: 600 });
  const rules = [['f', 'p', '1.2', 'stop the search', 'repo tests also pass and the reproduction runs the changed lines', '', C.good], ['f', 'p', '1.0', 'stop the search', 'one corroborating check missing', '', C.good], ['?', 'p', '0.3', 'keep searching', 'the reverted run gives no verdict', '', C.ochre], ['p', 'p', '0', 'prune location', 'the reproduction never hit the bug', '', C.bad], ['?', '?', '0', 'try the next cell', 'no signal or a broken harness', '', C.muted]];
  rules.forEach(([r, pt, sc, act, n1, n2, c], i) => {
    const y = 92 + i * 64;
    s += R_(rx - 8, y - 22, 410, 56, { f: i % 2 ? C.surf : mix(C.surf, C.grid, 0.5), r: 4 });
    s += icon(rx + 14, y - 4, r) + icon(rx + 82, y - 4, pt);
    s += T(rx + 150, y + 1, sc, { s: 17, w: 600, sans: 1, c, a: 'middle' }) + T(rx + 196, y + 1, act, { s: 13, w: 600, c });
    s += T(rx, y + 22, n1, { s: 11.5, c: C.muted, i: 1 }) + (n2 ? T(rx + 196, y + 22, n2, { s: 11.5, c: C.muted, i: 1 }) : '');
  });
  s += T(rx, 425, 'No decision reads the hidden grader.', { s: 12.5, c: C.muted });
  // left: search grid
  s += T(20, 28, 'Search over candidate cells', { s: 15, w: 600 });
  const locs = ['utils.py', 'ascii.py', 'core.py', 'io.py'], appr = ['approach A', 'approach B'];
  const gx = 92, gy = 76, cw = 56, ch = 56;
  locs.forEach((l, j) => { s += T(gx + j * cw + cw / 2, gy - 8, l, { a: 'middle', s: 10, mono: 1, c: C.muted }); });
  appr.forEach((a, i) => { s += T(gx - 8, gy + i * ch + ch / 2 + 4, a, { a: 'end', s: 11.5, c: C.muted, i: 1 }); });
  const cell = { '0,1': ['1', '0', 'prune'], '0,0': ['2', '0.3', 'keep'], '1,0': ['3', '1.2', 'stop'] };
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
    const x = gx + j * cw, y = gy + i * ch, c = cell[`${i},${j}`], pruned = j === 1 && !c;
    let f = C.grid, st = C.rule; if (c) { f = c[2] === 'stop' ? C.goodSoft : c[2] === 'prune' ? C.badSoft : mix(C.surf, C.ochre, 0.15); st = c[2] === 'stop' ? C.good : c[2] === 'prune' ? C.bad : C.ochre; }
    s += R_(x + 2, y + 2, cw - 4, ch - 4, { f, s: st, r: 5, dash: c ? '' : '3 3' });
    if (c) { s += T(x + 10, y + 18, c[0], { s: 11, sans: 1, c: C.muted }) + T(x + cw / 2, y + 38, c[1], { a: 'middle', s: 16, w: 600, sans: 1, c: st }); }
    else if (pruned) s += cross(x + cw / 2, y + ch / 2, C.bad, 0.9);
    else s += T(x + cw / 2, y + ch / 2 + 4, 'not run', { a: 'middle', s: 10, c: C.faint, i: 1 });
  }
  s += wrap(20, 220, ['Cell 1 passes on both trees, so its', 'location is pruned. Cell 3 confirms a', 'differential, so the search stops and', 'five cells never run.'], { s: 12.5, lh: 16, c: C.muted });
  s += T(20, 312, '52.8%', { s: 30, w: 600, c: C.good, sans: 1 }) + T(118, 310, 'resolved, against 46.8%', { s: 13, c: C.muted }) + T(118, 326, 'for eight samples', { s: 13, c: C.muted });
  s += T(20, 362, '48.1%', { s: 30, w: 600, c: C.good, sans: 1 }) + T(118, 360, 'of the agent-steps', { s: 13, c: C.muted }) + T(118, 376, 'that eight samples use', { s: 13, c: C.muted });
  s += T(20, 420, 'All 500 SWE-bench Verified issues.', { s: 11.5, c: C.muted, i: 1 });
  add('dvs', W, H, s, 'Differential verification runs the reproduction on the patched and the reverted tree, scores the result, and stops or prunes the search');
}

// ===================== DVS ABLATION (Table 21) =====================
{
  const W = 820, H = 320; let s = '';
  const rows = [['Full differential verification', 52.8, 503, C.good], ['without early stopping', 52.8, 728, C.sage], ['without regression and coverage checks', 52.2, 511, C.sage], ['without location pruning', 51.2, 598, C.sage], ['four cells instead of eight', 49.2, 452, C.sage], ['without the reverted-tree run', 47.4, 665, C.bad], ['Eight independent samples', 46.8, 1179, C.base]];
  const x0 = 290, sc = 6.2;
  s += T(x0, 22, 'resolved, of 500', { s: 12, c: C.muted, i: 1 }) + T(760, 22, 'steps per solve', { s: 12, c: C.muted, i: 1, a: 'end' });
  rows.forEach(([t, v, st, c], i) => {
    const y = 40 + i * 38;
    s += T(x0 - 12, y + 17, t, { a: 'end', s: 13, w: i === 0 ? 600 : 400, c: i === 0 ? C.good : C.ink });
    s += R_(x0, y + 4, v * sc, 20, { f: c, r: 2 }) + T(x0 + v * sc + 6, y + 19, `${v.toFixed(1)}%`, { s: 12.5, w: 600, sans: 1 });
    s += T(760, y + 19, st.toLocaleString('en-US'), { a: 'end', s: 12.5, sans: 1, c: C.muted });
  });
  s += L_(x0, 36, x0, 310, C.axis);
  add('dvsAblation', W, H, s, 'Removing the reverted-tree run costs the most accuracy; early stopping saves compute without changing accuracy');
}

// ===================== PIPELINE =====================
{
  const W = 1100, H = 380; let s = '';
  const st = [['1', 'Diagnose', C.ink, ['Run six search procedures and', 'eight method preambles on', 'all 500 Verified issues.', 'Find where compute is wasted.']],
    ['2', 'Weighted SFT', C.teal, ['Imitate 5,061 trajectories', 'from 230 issues, weighted by', 'quality, exploration and', 'efficiency.']],
    ['3', 'Mutation RL', C.ochre, ['The policy writes a patch and', 'a test. The test earns credit', 'for each wrong variant that', 'its assertions catch.']],
    ['✓', 'Trained policy', C.good, ['Searches more locations and', 'checks its own patch with', 'discriminating tests, with no', 'search scaffold at inference.']]];
  const bw = 236, gap = 32;
  st.forEach(([n, t, c, lines], i) => {
    const x = 20 + i * (bw + gap);
    s += R_(x, 40, bw, 164, { f: mix(C.surf, c, 0.06), s: c, sw: 1.4, r: 8 });
    s += Ci(x + 24, 66, 13, { f: c }) + T(x + 24, 71, n, { a: 'middle', s: 13, w: 700, c: C.surf, sans: 1 }) + T(x + 46, 72, t, { s: 16, w: 600, c });
    s += wrap(x + 18, 104, lines, { s: 13, lh: 18 });
    if (i < 3) s += A(x + bw + 3, 122, x + bw + gap - 3, 122, { c: C.muted, w: 1.6 });
  });
  // data split
  s += T(20, 248, 'Where the 500 SWE-bench Verified issues go', { s: 14, w: 600 });
  const tot = 1060, bx = 20, by = 262;
  const seg = [[230, 'training issues for SFT and RL', C.teal], [180, 'held out, training repositories', C.sage], [90, 'held out, new repos', C.ochre]];
  let x = bx; seg.forEach(([n, t, c]) => { const w = tot * n / 500; s += R_(x, by, w - 3, 30, { f: c, r: 3 }) + T(x + 10, by + 20, `${n}`, { s: 14, w: 700, c: C.surf, sans: 1 }) + T(x + 50, by + 20, t, { s: 12.5, c: C.surf }); x += w; });
  s += `<path d="M${bx + tot * 230 / 500},${by + 38} v6 h${tot * 270 / 500 - 3} v-6" fill="none" stroke="${C.muted}"/>`;
  s += T(bx + tot * 230 / 500 + tot * 270 / 1000, by + 62, '270 issue-held-out evaluation issues', { a: 'middle', s: 12.5, c: C.muted, i: 1 });
  s += T(20, by + 104, 'Transfer suites, never used for any design choice', { s: 12.5, c: C.muted });
  ['SWE-bench Pro (731)', 'SWE-PolyBench', 'SWE-bench Lite', 'DeepSWE (113)'].forEach((t, i) => { s += R_(330 + i * 172, by + 88, 160, 24, { f: C.surf, s: C.axis, r: 12 }) + T(410 + i * 172, by + 104, t, { a: 'middle', s: 12 }); });
  add('pipeline', W, H, s, 'Diagnose, then weighted SFT, then mutation RL; with the split of the 500 Verified issues and the transfer suites');
}

// ===================== WEIGHTED SFT =====================
{
  const W = 900, H = 330; let s = '';
  s += T(20, 26, 'weight  =  quality tier  ×  (1 + exploration)  ×  efficiency', { s: 15, i: 1 });
  const act = { r: C.base, e: C.ochre, t: C.plum, x: C.blue, s: C.good };
  const rows = [['Tier 1, resolved after moving to a new location', 1.0, 0.6, 80, 'rrxerrexts'], ['Tier 1, resolved at the first site', 1.0, 0, 150, 'rrreexeexeexts'], ['Tier 2, passes its own verifier', 0.6, 0.4, 60, 'rrexts'], ['Tier 3, weak positive signal', 0.25, 0, 200, 'rrreeeeexxeeexeexes'], ['No signal', 0, 0, 120, 'rrreeexeeexs']];
  rows.forEach(([t, tier, nov, steps, seq], i) => {
    const y = 66 + i * 50, eff = 1 + 0.5 * (1 - Math.min(1, steps / 120)), w = tier * (1 + nov) * eff;
    s += T(20, y + 4, t, { s: 13 }) + T(20, y + 21, `tier ${tier} · exploration ${nov} · ${steps} steps`, { s: 11.5, c: C.muted, i: 1 });
    [...seq].forEach((k, j) => { s += R_(370 + j * 11, y - 8, 8, 20, { f: act[k], r: 2, op: 0.85 }); });
    s += R_(620, y - 8, 150 * w / 2, 20, { f: w > 0 ? C.teal : C.grid, r: 2 }) + T(626 + 150 * w / 2, y + 7, w.toFixed(2), { s: 13, w: 600, sans: 1 });
  });
  s += L_(620, 50, 620, 300, C.axis);
  s += T(620, 46, 'training weight', { s: 12, c: C.muted, i: 1 });
  s += key(370, 318, [['read', C.base], ['run', C.blue], ['edit', C.ochre], ['test', C.plum], ['submit', C.good]]);
  add('sftWeights', W, H, s, 'Training weights for five example trajectories under the weighted SFT rule');
}

// ===================== KILL MATRIX (rebuttal Table R2) =====================
{
  const W = 960, H = 470; let s = '';
  const V = [['V1', 595, 'logic', 1.0, [1, 0, 1, 0, 0, 0]], ['V2', 603, 'value', 1.0, [1, 1, 0, 0, 1, 0]], ['V3', 605, 'control', 1.25, [0, 1, 0, 0, 1, 0]], ['V4', 603, 'boundary', 1.0, [0, 0, 0, 1, 0, 0]], ['V5', 607, 'effect', 1.5, [0, 0, 0, 0, 0, 1]], ['V6', 597, 'boundary', 1.0, [0, 0, 1, 1, 0, 0]], ['V7', 607, 'value', 1.0, [1, 0, 0, 0, 1, 0]], ['V8', 600, 'control', 1.25, [0, 1, 0, 0, 0, 1]]];
  const ct = [1.333, 1.583, 1.0, 1.5, 1.458, 2.125], cs = [14.8, 17.6, 11.1, 16.7, 16.2, 23.6];
  const x0 = 250, y0 = 78, cw = 62, ch = 38;
  s += T(20, 26, 'matplotlib-21568 · one RL rollout · 8 wrong variants · 6 assertions · 0 survivors', { s: 13.5, c: C.muted });
  for (let j = 0; j < 6; j++) s += T(x0 + j * cw + cw / 2, y0 - 12, `a${j + 1}`, { a: 'middle', s: 14, i: 1, w: 600 });
  s += T(x0 + 6 * cw + 34, y0 - 12, 'κ', { a: 'middle', s: 15, i: 1 }) + T(x0 + 6 * cw + 34, y0 - 28, 'catchers', { a: 'middle', s: 10.5, c: C.muted, sans: 1 });
  s += T(20, y0 - 12, 'variant', { s: 12, c: C.muted, i: 1 }) + T(84, y0 - 12, 'fault class', { s: 12, c: C.muted, i: 1 }) + T(200, y0 - 12, 'ω', { s: 13, c: C.muted, i: 1 });
  V.forEach(([v, line, cl, w, k], i) => {
    const y = y0 + i * ch, kap = k.reduce((a, b) => a + b, 0);
    s += T(20, y + 24, v, { s: 13, w: 600, sans: 1 }) + T(48, y + 24, `l.${line}`, { s: 10.5, mono: 1, c: C.muted });
    s += R_(84, y + 9, 92, 20, { f: mix(C.surf, CLS[cl], 0.18), r: 10 }) + T(130, y + 23, cl === 'control' ? 'control flow' : cl, { a: 'middle', s: 11.5, c: CLS[cl] });
    s += T(200, y + 24, w.toFixed(2), { s: 12, sans: 1, c: C.muted });
    k.forEach((on, j) => {
      const x = x0 + j * cw;
      s += R_(x + 3, y + 3, cw - 6, ch - 6, { f: on ? mix(C.surf, CLS[cl], 0.75) : C.grid, r: 4 });
      if (on) s += T(x + cw / 2, y + 24, `${(w / kap).toFixed(2)}`, { a: 'middle', s: 11.5, sans: 1, c: C.surf, w: 600 });
    });
    s += T(x0 + 6 * cw + 34, y + 24, kap, { a: 'middle', s: 14, w: 600, sans: 1 });
  });
  const yb = y0 + 8 * ch + 10;
  s += L_(x0, yb, x0 + 6 * cw, yb, C.ink);
  s += T(x0 - 12, yb + 22, 'credit c̃', { a: 'end', s: 13, i: 1 }) + T(x0 - 12, yb + 46, 'share c', { a: 'end', s: 13, i: 1 });
  ct.forEach((v, j) => { s += T(x0 + j * cw + cw / 2, yb + 22, v.toFixed(2), { a: 'middle', s: 12.5, sans: 1, w: 600 }); s += R_(x0 + j * cw + 8, yb + 32, (cw - 16) * cs[j] / 25, 18, { f: C.good, r: 2, op: 0.85 }); s += T(x0 + j * cw + cw / 2, yb + 64, `${cs[j]}%`, { a: 'middle', s: 11, sans: 1, c: C.muted }); });
  // annotations
  const ax = x0 + 6 * cw + 70;
  s += wrap(ax, 104, ['A catch is worth the class weight ω', 'of the variant. It is split equally', 'among the assertions that catch it.'], { s: 13, lh: 17 });
  s += R_(x0 + 3 * cw + 1, y0 + 3 * ch + 1, cw - 2, ch - 2, { s: C.teal, sw: 2.2, r: 6 });
  s += wrap(ax, 184, ['V4 has one catcher, so a4 earns', 'the full weight of 1.00.'], { s: 13, lh: 17, c: C.teal });
  s += R_(x0 + 5 * cw + 1, y0 + 4 * ch + 1, cw - 2, ch - 2, { s: '#8a5a3c', sw: 2.2, r: 6 });
  s += wrap(ax, 244, ['V5 is an effect fault (ω = 1.5) that', 'only a6 catches. This makes a6 the', 'most valuable assertion, at 23.6%.'], { s: 13, lh: 17, c: '#8a5a3c' });
  s += wrap(ax, 330, ['A redundant assertion earns less than', 'a new one, which pushes the policy', 'toward assertions that test different', 'input regimes.'], { s: 13, lh: 17, c: C.muted });
  add('killMatrix', W, H, s, 'Kill matrix of one training rollout: which assertions catch which wrong variants, and the credit each assertion earns');
}

// ===================== REWARD ORDERING =====================
{
  const W = 900, H = 230; let s = '';
  const X = v => 70 + (v + 1) * 120;
  s += L_(X(-1), 120, X(5.6), 120, C.axis);
  [-1, 0, 1, 2, 3, 4, 5].forEach(v => { s += L_(X(v), 116, X(v), 124, C.axis) + T(X(v), 140, v, { a: 'middle', s: 11, sans: 1, c: C.muted }); });
  s += R_(X(-0.5), 86, X(2.1) - X(-0.5), 24, { f: C.badSoft, s: C.bad, r: 12 }) + T((X(-0.5) + X(2.1)) / 2, 102, 'every incorrect rollout', { a: 'middle', s: 13, c: C.bad, w: 600 });
  s += R_(X(2.5), 86, X(5.1) - X(2.5), 24, { f: C.goodSoft, s: C.good, r: 12 }) + T((X(2.5) + X(5.1)) / 2, 102, 'every correct rollout', { a: 'middle', s: 13, c: C.good, w: 600 });
  s += `<path d="M${X(2.1)},70 v-8 h${X(2.5) - X(2.1)} v8" fill="none" stroke="${C.ink}"/>` + T((X(2.1) + X(2.5)) / 2, 54, 'gap', { a: 'middle', s: 12, i: 1 });
  s += T(70, 26, 'reward  =  3.0 correct  +  1.0 verification  +  0.4 edit  +  0.2 process', { s: 15, i: 1 });
  s += wrap(70, 172, ['The extra terms span at most 2.6 points, less than the 3.0 for correctness. Every correct rollout outranks', 'every incorrect one. The extra terms only order rollouts within each class.'], { s: 13, lh: 17, c: C.muted });
  add('reward', W, H, s, 'Correct rollouts always outrank incorrect ones; verification and exploration terms order rollouts inside each class');
}

// ===================== HEADLINE RESULTS (Tables 3, 7) =====================
{
  const W = 860, H = 340; let s = '';
  const groups = [['pass@1', [31.9, 35.2, 43.0], 'one greedy attempt'], ['oracle pass@8', [46.7, 51.1, 60.7], 'a correct fix exists in 8'], ['Selected@8', [33.5, 38.5, 50.5], 'the agent returns a correct fix']];
  const ax = axes(70, 40, 740, 220, [0, 3], [0, 70], { yt: [0, 20, 40, 60], yf: v => v + '%' });
  s += ax.s;
  const pol = ['Base', 'SFT', 'RL'];
  groups.forEach(([t, vals, sub], g) => {
    vals.forEach((v, k) => { const x = ax.X(g + 0.2 + k * 0.2), w = ax.X(0.18) - ax.X(0); s += R_(x, ax.Y(v), w, ax.Y(0) - ax.Y(v), { f: POL[pol[k]], r: 2 }) + T(x + w / 2, ax.Y(v) - 6, v.toFixed(1), { a: 'middle', s: 12, w: k === 2 ? 700 : 400, sans: 1 }); });
    s += T(ax.X(g + 0.5), 284, t, { a: 'middle', s: 14, w: 600 }) + T(ax.X(g + 0.5), 300, sub, { a: 'middle', s: 12, i: 1, c: C.muted });
  });
  s += key(560, 26, [['Base', C.base], ['SFT', C.sage], ['SFT + RL', C.good]]);
  s += T(70, 330, 'Selection efficiency, Selected@8 divided by pass@8, rises from 0.72 to 0.75 to 0.83.', { s: 12.5, c: C.muted });
  add('headline', W, H, s, 'pass@1, oracle pass@8 and Selected@8 rise from base to SFT to RL on 270 held-out issues');
}

// ===================== POLICY VS SCAFFOLD (OpenReview Table R1) =====================
{
  const W = 860, H = 420; let s = '';
  const ax = axes(80, 40, 560, 300, [0, 600], [28, 60], { xt: [0, 100, 200, 300, 400, 500, 600], yt: [30, 35, 40, 45, 50, 55, 60], yf: v => v + '%', xl: 'agent-steps per issue', yl: 'resolved, of 270 held-out issues' });
  s += ax.s;
  const base = [['one attempt', 68, 31.9], ['8 samples', 544, 33.5], ['differential verification', 272, 45.2]];
  const rl = [['one attempt', 61, 43.0], ['4 samples', 244, 47.4], ['8 samples', 488, 50.5], ['differential verification', 238, 57.4]];
  const lab = (pts, c, off) => pts.map(([n, x, y], i) => Ci(ax.X(x), ax.Y(y), 6, { f: c, s: C.surf, sw: 1.2 }) + T(ax.X(x) + off[i][0], ax.Y(y) + off[i][1], `${n} ${y.toFixed(1)}`, { s: 12, c, a: off[i][2] || 'start' })).join('');
  s += lab(base, C.bad, [[10, 16], [-10, 18, 'end'], [12, 16]]);
  s += lab(rl, C.good, [[10, -8], [-10, -10, 'end'], [10, -8], [12, -8]]);
  // matched budget bracket
  s += `<rect x="${p(ax.X(236))}" y="${p(ax.Y(48.6))}" width="${p(ax.X(280) - ax.X(236))}" height="${p(ax.Y(44) - ax.Y(48.6))}" rx="8" fill="none" stroke="${C.ink}" stroke-dasharray="3 3"/>`;
  s += wrap(660, 70, ['Matched budget', '4.3M input tokens per issue'], { s: 13, w: 600, lh: 17 });
  s += wrap(660, 112, ['The trained policy with no', 'scaffold (47.4%) beats the base', 'policy with the scaffold (45.2%).'], { s: 13, lh: 17, c: C.muted });
  s += wrap(660, 186, ['One trained attempt recovers', '83% of the scaffold gain at', '22% of its steps.'], { s: 13, lh: 17, c: C.muted });
  s += wrap(660, 260, ['The two compound. The scaffold', 'adds 10.0 points on top of the', 'trained policy.'], { s: 13, lh: 17, c: C.muted });
  s += key(80, 410, [['base policy', C.bad], ['trained policy', C.good]]);
  add('scaffold', W, H, s, 'Resolution against agent-steps for base and trained policies with and without the differential-verification scaffold');
}

// ===================== VERIFIER ON FROZEN BANK (Table 4) =====================
{
  const W = 860, H = 320; let s = '';
  const rows = [['rejects wrong repairs', [70.0, 73.0, 78.0, 87.4], true], ['accepts correct repairs', [68.0, 72.0, 74.0, 80.0], true], ['balanced accuracy', [69.0, 72.5, 76.0, 83.7], true], ['accepts wrong repairs (lower is better)', [30.0, 27.0, 22.0, 12.6], false]];
  const cols = [C.base, C.sage, C.ochre, C.good], names = ['Base', 'SFT', 'correctness-only RL', 'full RL'];
  const X = v => 300 + v * 5;
  [0, 20, 40, 60, 80, 100].forEach(v => { s += L_(X(v), 40, X(v), 250, C.grid) + T(X(v), 268, v + '%', { a: 'middle', s: 10.5, sans: 1, c: C.muted }); });
  rows.forEach(([t, v, up], i) => {
    const y = 66 + i * 50;
    s += T(285, y + 4, t, { a: 'end', s: 13 });
    s += L_(X(Math.min(...v)), y, X(Math.max(...v)), y, C.axis, { w: 2 });
    v.forEach((x, k) => { s += Ci(X(x), y, k === 3 ? 7 : 5, { f: cols[k], s: C.surf, sw: 1 }); });
    s += T(X(v[3]) + (up ? 12 : -12), y + 4, v[3].toFixed(1), { s: 12.5, w: 600, sans: 1, c: C.good, a: up ? 'start' : 'end' });
  });
  s += key(300, 300, names.map((n, k) => [n, cols[k]]));
  add('bank', W, H, s, 'On one frozen bank of 4,563 labeled repairs, the RL verifier rejects more wrong repairs and accepts more correct ones');
}

// ===================== GENERATOR / VERIFIER SWAP (Table 15) =====================
{
  const W = 800, H = 380; let s = '';
  const x0 = 270, y0 = 70, cw = 170, ch = 100;
  const cells = [[[31.9, 52.0], [36.5, 66.0]], [[38.5, 58.0], [43.0, 72.0]]];
  s += T(x0 + cw, 30, 'verifier', { a: 'middle', s: 14, w: 600 });
  ['base', 'trained'].forEach((t, j) => { s += T(x0 + j * cw + cw / 2, y0 - 12, t, { a: 'middle', s: 13, c: C.muted, i: 1 }); });
  s += T(x0 - 190, y0 + ch - 30, 'repair', { a: 'middle', s: 14, w: 600 }) + T(x0 - 190, y0 + ch - 12, 'generator', { a: 'middle', s: 14, w: 600 });
  ['base', 'trained'].forEach((t, i) => { s += T(x0 - 14, y0 + i * ch + ch / 2 + 4, t, { a: 'end', s: 13, c: C.muted, i: 1 }); });
  cells.forEach((row, i) => row.forEach(([r, sel], j) => {
    const t = (i + j) / 2;
    s += R_(x0 + j * cw + 4, y0 + i * ch + 4, cw - 8, ch - 8, { f: mix(C.surf, C.good, 0.08 + t * 0.4), s: mix(C.rule, C.good, t), r: 8 });
    s += T(x0 + j * cw + cw / 2, y0 + i * ch + 50, `${r.toFixed(1)}%`, { a: 'middle', s: 24, w: 600, sans: 1, c: t === 1 ? C.surf : C.ink });
    s += T(x0 + j * cw + cw / 2, y0 + i * ch + 72, `selection accuracy ${sel.toFixed(0)}%`, { a: 'middle', s: 11.5, c: t === 1 ? C.surf : C.muted });
  }));
  s += A(x0 + cw / 2 + 26, y0 + 2 * ch + 22, x0 + cw + cw / 2 - 26, y0 + 2 * ch + 22, { c: C.teal, w: 1.8 }) + T(x0 + cw, y0 + 2 * ch + 16, '+4.6 trained verifier', { a: 'middle', s: 12, w: 700, c: C.teal, sans: 1 });
  s += A(x0 - 78, y0 + ch / 2 + 10, x0 - 78, y0 + ch + ch / 2 - 10, { c: C.ochre, w: 1.8 }) + T(x0 - 86, y0 + ch + 4, '+6.6', { a: 'end', s: 12, w: 700, c: C.ochre, sans: 1 }) + T(x0 - 86, y0 + ch + 18, 'trained generator', { a: 'end', s: 11, c: C.ochre, sans: 1 });
  s += wrap(x0 + 2 * cw + 20, 100, ['A better verifier alone', 'adds 4.6 points.', '', 'A better generator alone', 'adds 6.6 points.', '', 'The two add up. Their', 'interaction is −0.1,', '95% CI [−2.6, 2.4].'], { s: 13, lh: 17, c: C.muted });
  s += T(20, 330, 'One greedy attempt per issue. The generator writes every patch and revision. The verifier writes', { s: 12, c: C.muted, i: 1 });
  s += T(20, 346, 'the test and decides whether to accept or ask for a revision.', { s: 12, c: C.muted, i: 1 });
  add('swap', W, H, s, 'Swapping the trained verifier or the trained generator into the base system raises resolution independently');
}

// ===================== CROSS ERROR SOURCE (Table 16) =====================
{
  const W = 860, H = 340; let s = '';
  const src = ['familiar operators', 'held-out operators', 'excluded generator', 'natural wrong repairs'];
  const data = { Base: [72, 64, 58, 51], SFT: [80, 73, 68, 62], RL: [91, 84, 79, 74] }, alt = [80, 78, 76, 78];
  const ax = axes(80, 40, 560, 220, [-0.3, 3.3], [40, 100], { yt: [40, 60, 80, 100], yf: v => v + '%', yl: 'wrong repairs rejected' });
  s += ax.s;
  src.forEach((t, i) => { s += T(ax.X(i), 280, t, { a: 'middle', s: 12 }); });
  s += T(ax.X(0), 296, 'closest to training', { a: 'middle', s: 11, i: 1, c: C.muted }) + T(ax.X(3), 296, 'written by other agents', { a: 'middle', s: 11, i: 1, c: C.muted });
  const line = (v, c, dash, w = 2.2) => `<path d="${v.map((y, i) => `${i ? 'L' : 'M'}${p(ax.X(i))},${p(ax.Y(y))}`).join('')}" fill="none" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>` + v.map((y, i) => Ci(ax.X(i), ax.Y(y), 4, { f: c })).join('');
  s += line(data.Base, C.base) + line(data.SFT, C.sage) + line(data.RL, C.good) + line(alt, C.teal, '5 4', 1.6);
  s += T(ax.X(3) + 12, ax.Y(74) + 4, 'SFT + RL 74', { s: 12.5, w: 600, c: C.good }) + T(ax.X(3) + 12, ax.Y(62) + 4, 'SFT 62', { s: 12.5, c: C.sage }) + T(ax.X(3) + 12, ax.Y(51) + 4, 'Base 51', { s: 12.5, c: C.muted });
  s += T(ax.X(3) + 12, ax.Y(78) - 8, 'correct repairs accepted 78', { s: 11.5, c: C.teal, i: 1 });
  s += wrap(680, 250, ['The RL verifier stays 11 to 12', 'points above SFT as the errors', 'move away from training.'], { s: 13, lh: 17, c: C.muted });
  add('errorSource', W, H, s, 'Rejection of wrong repairs falls as the error source moves away from training, and the RL verifier stays above SFT');
}

// ===================== CREDIT CONTROLS (Table 5b) =====================
{
  const W = 880, H = 340; let s = '';
  const rows = [['SFT starting point', 35.2, 26.8], ['correctness only', 39.6, 28.5], ['+ scalar verification reward', 40.7, 38.4], ['prior mutation-RL reward', 40.7, 35.5], ['shuffled assertion credit', 40.0, 31.5], ['uniform assertion credit', 41.5, 38.0], ['full objective', 43.0, 41.7]];
  const x1 = 290, x2 = 560, sc = 5;
  s += T(x1, 22, 'pass@1', { s: 13, w: 600 }) + T(x2, 22, 'verifier precision', { s: 13, w: 600 });
  rows.forEach(([t, a, b], i) => {
    const y = 38 + i * 38, full = i === 6, c = full ? C.good : i === 0 ? C.base : C.sage;
    s += T(x1 - 12, y + 17, t, { a: 'end', s: 13, w: full ? 600 : 400, c: full ? C.good : C.ink });
    s += R_(x1, y + 4, a * sc, 20, { f: c, r: 2 }) + T(x1 + a * sc + 6, y + 19, a.toFixed(1), { s: 12.5, w: full ? 700 : 400, sans: 1 });
    s += R_(x2, y + 4, b * sc, 20, { f: c, r: 2 }) + T(x2 + b * sc + 6, y + 19, b.toFixed(1), { s: 12.5, w: full ? 700 : 400, sans: 1 });
  });
  s += L_(x1, 34, x1, 310, C.axis) + L_(x2, 34, x2, 310, C.axis);
  s += T(x1, 332, 'All runs start from one SFT checkpoint with matched issues, updates and rollouts. Full objective over three seeds 43.0 ± 0.7.', { s: 12, c: C.muted, i: 1 });
  add('credit', W, H, s, 'Reward controls from one SFT checkpoint; attributed assertion credit beats uniform and shuffled credit at equal mass');
}

// ===================== BEHAVIOUR CHANGES (Tables 2, 7) =====================
{
  const W = 900, H = 400; let s = '';
  const rows = [['How it searches', 'base → SFT, Verified'], ['distinct locations in 8 samples', 1.41, 1.98, ''], ['files read before the first edit', 1.87, 2.19, ''], ['steps to the first submission', 62.5, 56.0, 'down'], ['lines changed per patch', 4, 2, 'down'], ['rate of edits to test files', 30.2, 18.4, 'down%'],
    ['How it tests', 'base → SFT + RL, held-out'], ['assertions per test, median', 0, 11, ''], ['fault classes covered, of 5', 0, 3, ''], ['test length in lines', 42, 33, 'down']];
  let y = 30;
  rows.forEach(r => {
    if (typeof r[1] === 'string') { s += T(20, y + 8, r[0], { s: 15, w: 600 }) + T(220, y + 8, r[1], { s: 12, i: 1, c: C.muted }); y += 34; return; }
    const [t, a, b, dir] = r, pct = dir.endsWith('%');
    s += T(40, y + 5, t, { s: 13 });
    const fmt = v => (Number.isInteger(v) ? v : v.toFixed(2).replace(/0$/, '')) + (pct ? '%' : '');
    s += T(380, y + 5, fmt(a), { a: 'end', s: 14, sans: 1, c: C.muted });
    s += A(392, y, 468, y, { c: C.good, w: 1.6 });
    s += T(480, y + 5, fmt(b), { s: 14, w: 700, sans: 1, c: C.good });
    s += T(560, y + 5, dir.startsWith('down') ? 'lower is better' : '', { s: 11.5, i: 1, c: C.muted });
    y += 30;
  });
  add('behaviour', W, H, s, 'How the agent changes after training: it reads more before editing, edits less, and writes tests with more assertions');
}

// ===================== TRANSFER AND SCALE (Tables 5a, 6, 14) =====================
{
  const W = 1000, H = 360; let s = '';
  // left: transfer pass@1 30B
  s += T(20, 24, 'Transfer, 30B, pass@1', { s: 14, w: 600 });
  const tr = [['SWE-bench Pro', [2.3, 15.7, 20.2]], ['SWE-PolyBench', [20.4, 24.2, 31.8]], ['DeepSWE', [0, 0, 0]]];
  const a1 = axes(60, 50, 400, 220, [0, 3], [0, 40], { yt: [0, 10, 20, 30, 40], yf: v => v + '%' });
  s += a1.s; const pol = ['Base', 'SFT', 'RL'];
  tr.forEach(([t, v], g) => {
    v.forEach((x, k) => { const bx = a1.X(g + 0.2 + k * 0.2), w = a1.X(0.18) - a1.X(0); s += R_(bx, a1.Y(x), w, a1.Y(0) - a1.Y(x), { f: POL[pol[k]], r: 2 }) + T(bx + w / 2, a1.Y(x) - 5, x.toFixed(1), { a: 'middle', s: 11, sans: 1, w: k === 2 ? 700 : 400 }); });
    s += T(a1.X(g + 0.5), 290, t, { a: 'middle', s: 13 });
  });
  s += T(a1.X(2.5), 306, 'partial progress on 17 → 21 tasks', { a: 'middle', s: 11, i: 1, c: C.muted });
  // right: scale pass@8 Verified
  s += T(540, 24, 'Model scale, SWE-bench Verified, pass@8', { s: 14, w: 600 });
  const sc = [['7B', [21.9, 30.4, 33.3]], ['14B', [27.0, 36.7, 42.6]], ['30B', [46.7, 51.1, 60.7]]];
  const a2 = axes(580, 50, 380, 220, [0, 3], [0, 70], { yt: [0, 20, 40, 60], yf: v => v + '%' });
  s += a2.s;
  sc.forEach(([t, v], g) => {
    v.forEach((x, k) => { const bx = a2.X(g + 0.2 + k * 0.2), w = a2.X(0.18) - a2.X(0); s += R_(bx, a2.Y(x), w, a2.Y(0) - a2.Y(x), { f: POL[pol[k]], r: 2 }) + T(bx + w / 2, a2.Y(x) - 5, x.toFixed(1), { a: 'middle', s: 11, sans: 1, w: k === 2 ? 700 : 400 }); });
    s += T(a2.X(g + 0.5), 290, t, { a: 'middle', s: 13 });
  });
  s += key(60, 340, [['Base', C.base], ['SFT', C.sage], ['SFT + RL', C.good]]);
  add('transfer', W, H, s, 'Gains transfer to SWE-bench Pro and SWE-PolyBench, and hold at 7B, 14B and 30B');
}

// ===================== EXPOSURE (Table 5a) =====================
{
  const W = 820, H = 270; let s = '';
  const rows = [['training issues (230)', 37.4, 45.7], ['held out, training repositories (180)', 36.7, 44.4], ['held out, unseen repositories (90)', 32.2, 40.0], ['SWE-bench Pro (731)', 15.7, 20.2]];
  const X = v => 330 + v * 9;
  [10, 20, 30, 40, 50].forEach(v => { s += L_(X(v), 30, X(v), 210, C.grid) + T(X(v), 228, v + '%', { a: 'middle', s: 10.5, sans: 1, c: C.muted }); });
  rows.forEach(([t, a, b], i) => {
    const y = 52 + i * 44;
    s += T(315, y + 4, t, { a: 'end', s: 13 });
    s += L_(X(a), y, X(b), y, C.good, { w: 2.4 }) + Ci(X(a), y, 5, { f: C.sage }) + Ci(X(b), y, 6, { f: C.good });
    s += T(X(b) + 12, y + 5, `+${(b - a).toFixed(1)}`, { s: 13, w: 700, sans: 1, c: C.good });
  });
  s += key(330, 256, [['SFT', C.sage], ['SFT + RL', C.good]]);
  s += T(X(50), 20, 'pass@1', { a: 'end', s: 12, i: 1, c: C.muted });
  add('exposure', W, H, s, 'The RL gain over SFT is the same on issues from unseen repositories as on training issues');
}

// ---------- write ----------
const out = join(here, '..', '..', '..', 'src', 'components', 'papers', 'tacr');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'figs.generated.ts'), `// Generated by scripts/papers/tacr/gen.mjs. Do not edit by hand.\nexport const FIGS: Record<string, string> = ${JSON.stringify(figs, null, 1)};\n`);
console.log('figures', Object.keys(figs).length);
const pv = process.argv[2];
if (pv) {
  mkdirSync(pv, { recursive: true });
  writeFileSync(join(pv, 'preview.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"><style>body{background:#f7f5ef;margin:0;padding:24px;font-family:'EB Garamond',serif}section{background:#fffdf8;border:1px solid #dce1d5;margin:0 auto 24px;max-width:1120px;padding:16px}svg{width:100%;height:auto;display:block}h3{margin:0 0 8px;font-weight:500}</style></head><body>${Object.entries(figs).map(([k, v]) => `<section><h3>${k}</h3>${v}</section>`).join('')}</body></html>`);
}

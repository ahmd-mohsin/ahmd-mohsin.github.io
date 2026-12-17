// Builds the figure preview page for "Reinforcement from preferences".
// Concept figures use the running example in example.json (an illustration).
// Data figures use only numbers printed in the GPRL paper.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const ex = JSON.parse(readFileSync(join(here, 'example.json'), 'utf8'));
const { PROMPT: PROMPT_TEXT, ANSWERS } = await import('./answers.mjs');
const countWords = t => t.replace(/[#*]/g, '').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;

// ---------- theme ----------
const C = { bg: '#f7f5ef', surf: '#fffdf8', ink: '#282e29', muted: '#657066', faint: '#7b8176', rule: '#dce1d5', grid: '#e8ebe3',
  axis: '#9aa196', p1: '#3f6f6a', p2: '#7d5a7a', p3: '#b2873a', hack: '#b5653d', gprl: '#3d644b', other: '#a3a99f', soft: '#c4d4bf' };
const PC = [C.p1, C.p2, C.p3];
const PN = ['substance', 'clarity', 'style and length'];
const SERIF = "'EB Garamond', Georgia, serif";
const SANS = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

// ---------- helpers ----------
const p = x => (+x).toFixed(1);
const rad = d => d * Math.PI / 180;
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
const minus = s => String(s).replace(/^-/, '−');
const fx = (x, d = 2) => minus((+x).toFixed(d));
const sg = (x, d = 2) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

function T(x, y, s, o = {}) {
  let a = `x="${p(x)}" y="${p(y)}" font-size="${o.s || 13}"`;
  if (o.a) a += ` text-anchor="${o.a}"`;
  if (o.c) a += ` fill="${o.c}"`;
  if (o.w) a += ` font-weight="${o.w}"`;
  if (o.i) a += ' font-style="italic"';
  if (o.sans) a += ` font-family="${SANS}"`;
  if (o.op) a += ` opacity="${o.op}"`;
  if (o.rot) a += ` transform="rotate(${o.rot} ${p(x)} ${p(y)})"`;
  return `<text ${a}>${s}</text>`;
}
// italic symbol with subscript, e.g. Y(1) -> y_1 ; rest is kept on the baseline
const Y = (i, rest = '', b = 'y') => `<tspan font-style="italic">${b}</tspan><tspan font-size="0.7em" dy="0.3em">${i}</tspan>` + (rest ? `<tspan dy="-0.3em">${rest}</tspan>` : '');
const yn = n => Y(n.slice(1));
const ansColor = n => n === 'y1' ? C.gprl : n === 'y7' ? C.hack : C.other;

function head(x, y, ang, c, h = 8) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const bx = x - h * ca, by = y - h * sa, nx = x - h * 0.6 * ca, ny = y - h * 0.6 * sa, px = -sa * h * 0.4, py = ca * h * 0.4;
  return `<path d="M${p(x)},${p(y)}L${p(bx + px)},${p(by + py)}L${p(nx)},${p(ny)}L${p(bx - px)},${p(by - py)}Z" fill="${c}"/>`;
}
function A(x1, y1, x2, y2, o = {}) {
  const c = o.c || C.ink, w = o.w || 1.3, h = o.h || (6 + w * 1.6);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const ex_ = x2 - h * 0.6 * Math.cos(ang), ey = y2 - h * 0.6 * Math.sin(ang);
  return `<g${o.op ? ` opacity="${o.op}"` : ''}><line x1="${p(x1)}" y1="${p(y1)}" x2="${p(ex_)}" y2="${p(ey)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>${head(x2, y2, ang, c, h)}</g>`;
}
function QA(x1, y1, cx, cy, x2, y2, o = {}) {
  const c = o.c || C.ink, w = o.w || 1.3, h = o.h || (6 + w * 1.6);
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const ex_ = x2 - h * 0.6 * Math.cos(ang), ey = y2 - h * 0.6 * Math.sin(ang);
  return `<g${o.op ? ` opacity="${o.op}"` : ''}><path d="M${p(x1)},${p(y1)}Q${p(cx)},${p(cy)} ${p(ex_)},${p(ey)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>${head(x2, y2, ang, c, h)}</g>`;
}
function PA(pts, o = {}) { // polyline arrow
  const c = o.c || C.ink, w = o.w || 1.3, h = o.h || (6 + w * 1.6);
  const [xa, ya] = pts[pts.length - 2], [xb, yb] = pts[pts.length - 1];
  const ang = Math.atan2(yb - ya, xb - xa);
  const q = pts.slice(0, -1).concat([[xb - h * 0.6 * Math.cos(ang), yb - h * 0.6 * Math.sin(ang)]]);
  return `<polyline points="${q.map(([x, y]) => `${p(x)},${p(y)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>` + head(xb, yb, ang, c, h);
}
const R_ = (x, y, w, h, o = {}) => `<rect x="${p(x)}" y="${p(y)}" width="${p(w)}" height="${p(h)}" rx="${o.r ?? 4}" fill="${o.f || 'none'}"${o.s ? ` stroke="${o.s}"` : ''}${o.sw ? ` stroke-width="${o.sw}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const L_ = (x1, y1, x2, y2, c = C.rule, o = {}) => `<line x1="${p(x1)}" y1="${p(y1)}" x2="${p(x2)}" y2="${p(y2)}" stroke="${c}" stroke-width="${o.w || 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.cap ? ' stroke-linecap="round"' : ''}/>`;
const Ci = (x, y, r, o = {}) => `<circle cx="${p(x)}" cy="${p(y)}" r="${r}" fill="${o.f || 'none'}"${o.s ? ` stroke="${o.s}"` : ''}${o.sw ? ` stroke-width="${o.sw}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" font-family="${SERIF}" fill="${C.ink}">${body}</svg>`;

// plane geometry
const tip = (phi, rho, cx, cy, R) => [cx + R * rho * Math.cos(rad(phi)), cy - R * rho * Math.sin(rad(phi))];
function plane(cx, cy, R, o = {}) {
  let s = '';
  if (o.fill) s += Ci(cx, cy, R, { f: o.fill });
  s += L_(cx - R - 10, cy, cx + R + 10, cy, C.grid) + L_(cx, cy - R - 10, cx, cy + R + 10, C.grid);
  s += `<circle cx="${p(cx)}" cy="${p(cy)}" r="${R}" fill="none" stroke="${o.c ? mix(C.surf, o.c, 0.55) : C.axis}" stroke-width="1" stroke-dasharray="1.5 3.5" stroke-linecap="round"/>`;
  if (o.ahead) {
    const r2 = R + 9, a1 = rad(-62), a2 = rad(-28);
    const x1 = cx + r2 * Math.cos(a1), y1 = cy - r2 * Math.sin(a1), x2 = cx + r2 * Math.cos(a2), y2 = cy - r2 * Math.sin(a2);
    s += `<path d="M${p(x1)},${p(y1)}A${r2},${r2} 0 0 0 ${p(x2)},${p(y2)}" fill="none" stroke="${C.muted}" stroke-width="1"/>` + head(x2, y2, Math.atan2(-Math.cos(a2), -Math.sin(a2)), C.muted, 7);
    s += T(cx + (r2 + 10) * Math.cos(rad(-45)), cy - (r2 + 10) * Math.sin(rad(-45)) + 8, 'ahead', { s: 11.5, i: 1, c: C.muted });
  }
  if (o.title) s += T(cx, cy - R - (o.tgap || 18), o.title, { a: 'middle', s: o.ts || 14, c: o.c || C.ink, i: 1 });
  return s;
}
function vecs(ans, l, cx, cy, R, o = {}) {
  let s = '';
  const order = Object.keys(ans).sort((a, b) => (a === 'y1' || a === 'y7') - (b === 'y1' || b === 'y7'));
  for (const n of order) {
    const a = ans[n]; const [x, y] = tip(a.phi[l], a.rho[l], cx, cy, R);
    const hi = o.hi ? o.hi(n) : (n === 'y1' || n === 'y7');
    const c = o.color ? o.color(n) : ansColor(n);
    s += A(cx, cy, x, y, { c, w: hi ? 2 : 1.1, op: hi ? 1 : 0.9 });
    if (o.labels !== false && !o.ring) {
      const d = 11 + (o.lpad || 0), ux = Math.cos(rad(a.phi[l])), uy = -Math.sin(rad(a.phi[l]));
      const anc = ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle';
      s += T(x + ux * d, y + uy * d + 4, o.lab ? o.lab(n) : yn(n), { a: anc, s: hi ? 13 : 11.5, c: hi ? c : C.muted });
    }
  }
  if (o.ring) {
    const it = Object.keys(ans).map(n => ({ n, a: ans[n].phi[l], la: ans[n].phi[l] })).sort((u, v) => u.a - v.a);
    for (let k = 0; k < 80; k++) for (let i = 1; i < it.length; i++) if (it[i].la - it[i - 1].la < o.ring) { const m = (it[i].la + it[i - 1].la) / 2; it[i - 1].la = m - o.ring / 2 - 0.01; it[i].la = m + o.ring / 2 + 0.01; }
    for (const { n, la } of it) {
      const a = ans[n], [x, y] = tip(a.phi[l], a.rho[l], cx, cy, R), hi = n === 'y1' || n === 'y7', c = ansColor(n);
      const lx = cx + (R + 7) * Math.cos(rad(la)), ly = cy - (R + 7) * Math.sin(rad(la));
      s += `<line x1="${p(x)}" y1="${p(y)}" x2="${p(lx)}" y2="${p(ly)}" stroke="${hi ? c : C.axis}" stroke-width="0.8" stroke-dasharray="1 2.5" stroke-linecap="round" opacity="0.8"/>`;
      const tx = cx + (R + 17) * Math.cos(rad(la)), ty = cy - (R + 17) * Math.sin(rad(la)) + 5, ux = Math.cos(rad(la));
      s += T(tx, ty, yn(n), { a: ux > 0.3 ? 'start' : ux < -0.3 ? 'end' : 'middle', s: hi ? 14 : 12.5, c: hi ? c : C.muted });
    }
  }
  return s;
}
function axes(x0, y0, w, h, xr, yr, o = {}) {
  const X = v => x0 + (v - xr[0]) / (xr[1] - xr[0]) * w, Yv = v => y0 + h - (v - yr[0]) / (yr[1] - yr[0]) * h;
  let s = '';
  (o.yt || []).forEach(v => { s += L_(x0, Yv(v), x0 + w, Yv(v), C.grid) + T(x0 - 7, Yv(v) + 4, o.yf ? o.yf(v) : v, { a: 'end', s: 10.5, c: C.muted, sans: 1 }); });
  (o.xt || []).forEach(v => { s += T(X(v), y0 + h + 16, o.xf ? o.xf(v) : v, { a: 'middle', s: 10.5, c: C.muted, sans: 1 }); });
  s += L_(x0, y0 + h, x0 + w, y0 + h, C.axis);
  if (o.xl) s += T(x0 + w / 2, y0 + h + 36, o.xl, { a: 'middle', s: 12.5, c: C.muted });
  if (o.yl) s += T(x0 - 2, y0 - 12, o.yl, { s: 12.5, c: C.muted });
  return { s, X, Y: Yv };
}
const wrap = (x, y, lines, o = {}) => lines.map((l, i) => T(x, y + i * (o.lh || 15), l, o)).join('');

// ---------- running example ----------
const names = ex.names, G = names.length, K = 3;
const ix = n => names.indexOf(n);
const answersMeta = Object.fromEntries(Object.entries(ANSWERS).map(([k, v]) => [k, { tags: v.tags, words: countWords(v.text), text: v.text.split('\n\n')[0].replace(/[#*]/g, '').trim() }]));
const PROMPT = PROMPT_TEXT;
const zs = v => { const m = mean(v), s = std(v); return v.map(x => (x - m) / s); };
const judgeAdv = zs(ex.judge);

// ---------- figures ----------
const figs = [];
const add = (part, id, title, tag, cap, art) => figs.push({ part, id, title, tag, cap, art, wide: id === 'f1' });

// 1. overview
{
  const W = 1100, H = 480; let s = '';
  const rows = [70, 160, 250];
  const cols = [[85, 'the prompt'], [225, 'the policy'], [345, 'eight responses'], [462, 'the frozen GPM'], [585, 'three planes'], [705, 'round robin'], [825, 'scale per plane'], [930, 'combine'], [1035, 'update']];
  cols.forEach(([x, t]) => { s += T(x, 20, t, { a: 'middle', s: 12, c: C.muted, sans: 1 }); });
  // prompt
  s += R_(20, 92, 130, 136, { f: C.surf, s: C.rule, r: 6 });
  s += wrap(30, 114, ['“My sourdough starter', 'rose well for a week,', 'but now it barely', 'bubbles and smells', 'like nail polish. What', 'is going wrong, and', 'how do I fix it?”'], { s: 12.5, lh: 16, i: 1 });
  s += A(153, 160, 180, 160, { c: C.muted });
  // policy
  s += R_(183, 128, 86, 64, { f: mix(C.surf, C.gprl, 0.08), s: C.gprl, r: 32 });
  s += T(226, 158, `<tspan font-style="italic">π</tspan><tspan font-size="0.7em" dy="0.3em" font-style="italic">θ</tspan>`, { a: 'middle', s: 20, c: C.gprl });
  s += T(226, 178, 'samples 8', { a: 'middle', s: 11.5, c: C.muted });
  s += A(272, 160, 298, 160, { c: C.muted });
  // eight answers
  names.forEach((n, i) => {
    const y = 74 + i * 22, c = ansColor(n), m = answersMeta[n];
    s += R_(301, y, 92, 18, { f: C.surf, s: n === 'y1' || n === 'y7' ? c : C.rule, r: 3 });
    s += T(308, y + 13.5, yn(n), { s: 12, c: n === 'y1' || n === 'y7' ? c : C.ink });
    s += R_(330, y + 7, Math.max(2, 56 * m.words / 560), 4, { f: mix(C.surf, c, 0.55), r: 2 });
  });
  s += A(396, 160, 420, 160, { c: C.muted });
  // GPM
  s += R_(422, 118, 82, 84, { f: mix(C.surf, C.ink, 0.04), s: C.ink, r: 6 });
  s += T(463, 144, 'GPM', { a: 'middle', s: 16, w: 600 });
  s += wrap(463, 164, ['each response', 'becomes', '3 vectors'], { a: 'middle', s: 11, c: C.muted, lh: 12 });
  // planes
  rows.forEach((cy, l) => {
    s += A(506, 160, 546, cy, { c: PC[l], op: 0.8 });
    s += plane(585, cy, 34, { c: PC[l] });
    s += vecs(ex.answers, l, 585, cy, 34, { labels: false });
    s += T(585 + 44, cy - 26, `${l + 1}`, { s: 11, c: PC[l], i: 1 });
  });
  // grids
  const mx = 0.46;
  rows.forEach((cy, l) => {
    s += A(626, cy, 664, cy, { c: PC[l], op: 0.8 });
    const g0x = 668, g0y = cy - 36, cs = 9;
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
      const v = ex.S[l][i][j];
      const f = i === j ? C.grid : v >= 0 ? mix(C.surf, PC[l], Math.min(1, v / mx)) : mix(C.surf, C.hack, Math.min(1, -v / mx) * 0.75);
      s += `<rect x="${g0x + j * cs}" y="${g0y + i * cs}" width="${cs - 1}" height="${cs - 1}" fill="${f}"/>`;
    }
  });
  // per-plane bars
  rows.forEach((cy, l) => {
    s += A(744, cy, 782, cy, { c: PC[l], op: 0.8 });
    s += L_(786, cy, 866, cy, C.axis);
    ex.adv[l].forEach((v, i) => {
      const h = v * 13, x = 788 + i * 10;
      s += `<rect x="${x}" y="${p(Math.min(cy, cy - h))}" width="7" height="${p(Math.abs(h))}" fill="${names[i] === 'y1' ? C.gprl : names[i] === 'y7' ? C.hack : mix(C.surf, PC[l], 0.7)}"/>`;
    });
  });
  // combine
  rows.forEach((cy, l) => { s += QA(870, cy, 892, (cy + 160) / 2, 906, 160 + (l - 1) * 10, { c: PC[l], op: 0.8 }); });
  s += Ci(930, 160, 24, { f: C.surf, s: C.gprl, sw: 1.5 });
  s += T(930, 168, 'Σ', { a: 'middle', s: 22, c: C.gprl });
  s += A(955, 160, 995, 160, { c: C.gprl, w: 1.6 });
  // update
  s += R_(998, 128, 76, 64, { f: mix(C.surf, C.gprl, 0.1), s: C.gprl, r: 6 });
  s += T(1036, 156, 'GRPO', { a: 'middle', s: 14, w: 600, c: C.gprl });
  s += T(1036, 174, 'update', { a: 'middle', s: 12, c: C.muted });
  // loop
  s += PA([[1074, 160], [1090, 160], [1090, 458], [226, 458], [226, 195]], { c: C.muted, dash: '4 4' });
  s += T(640, 452, 'repeat with the updated policy', { a: 'middle', s: 12, c: C.muted, i: 1 });
  // drift monitor
  s += R_(640, 330, 250, 84, { f: mix(C.surf, C.p3, 0.07), s: C.p3, r: 6 });
  s += T(652, 352, 'drift monitor', { s: 14, w: 600, c: C.p3 });
  s += T(652, 372, 'which plane holds the spread? α(t)', { s: 12, c: C.ink });
  s += T(652, 390, 'how far has it moved? D(t) = KL(α(t) ‖ α(0))', { s: 12, c: C.ink });
  s += T(652, 407, 'if D(t) > τ, adjust', { s: 12, c: C.muted, i: 1 });
  let ax = 812; ex.alpha.forEach((a, l) => { s += R_(ax, 344, 66 * a, 10, { f: PC[l], r: 0 }); ax += 66 * a; });
  s += PA([[826, 296], [826, 328]], { c: C.p3, dash: '3 3' });
  s += PA([[890, 372], [930, 372], [930, 186]], { c: C.p3 });
  s += PA([[930, 372], [1036, 372], [1036, 194]], { c: C.p3 });
  s += T(936, 300, 'plane weights', { s: 11.5, c: C.p3, i: 1 });
  s += T(1042, 300, 'KL weight β', { s: 11.5, c: C.p3, i: 1 });
  add('Overview', 'f1', 'GPRL in one picture', 'Illustration',
    'One training step. The policy writes eight answers to one prompt. A frozen general preference model (GPM) turns each answer into three arrows, one per plane. Every pair of answers is compared inside each plane, scaled on that plane’s own spread, and added up into one advantage for a normal GRPO update. A drift monitor watches which plane holds the spread and steps in when one plane starts to take over.',
    svg(W, H, s, 'GPRL pipeline from prompt to update with the drift monitor loop'));
}

// 2. the example (HTML cards)
{
  const cards = names.map(n => {
    const m = answersMeta[n], c = ansColor(n);
    return `<div class="card${n === 'y1' ? ' good' : n === 'y7' ? ' bad' : ''}"><div class="ch"><span class="yn">y<sub>${n.slice(1)}</sub></span>${m.tags.map(t => `<span class="chip">${t}</span>`).join('')}</div><p>${m.text}</p><div class="len"><i style="width:${Math.max(1.5, 100 * m.words / 560)}%;background:${c}"></i></div><div class="lw">about ${m.words} words</div></div>`;
  }).join('');
  const art = `<div class="prompt"><span>The prompt</span>${PROMPT}</div><div class="cards">${cards}</div>`;
  add('The example', 'f2', 'One prompt, eight answers', 'Illustration',
    'The running example. These eight answers are made up, and every figure marked as an illustration uses them. Answer 1 is what a baker would want. Answer 7 is the one that looks impressive. Keep an eye on both.', art);
}

// 3. one bit, many reasons
{
  const W = 760, H = 300; let s = '';
  const reasons = [['A names the real cause', C.p1, 1], ['A’s steps are easy to follow', C.p2, 1], ['A is a third of the length', C.p3, 1], ['B looks polished', C.p3, 7], ['B is fun to read', C.p3, 7], ['B covers more ground', C.p1, 7]];
  reasons.forEach(([t, c, who], i) => {
    const y = 48 + i * 40;
    s += Ci(34, y - 4, 5, { f: c });
    s += T(48, y, t, { s: 14 });
    s += T(268, y, who === 1 ? 'for A' : 'for B', { s: 12.5, c: who === 1 ? C.gprl : C.hack, a: 'end', i: 1 });
    s += `<path d="M280,${y - 4} C380,${y - 4} 380,150 470,150" fill="none" stroke="${c}" stroke-width="1.4" opacity="0.75"/>`;
  });
  s += Ci(470, 150, 4, { f: C.ink });
  s += A(474, 150, 560, 150, { w: 2.4 });
  s += R_(564, 112, 170, 76, { f: C.surf, s: C.ink, r: 6, sw: 1.2 });
  s += T(649, 145, 'A ≻ B', { a: 'middle', s: 22, i: 1 });
  s += T(649, 170, 'the recorded label', { a: 'middle', s: 12, c: C.muted, i: 1 });
  s += T(649, 222, 'Which considerations decided?', { a: 'middle', s: 13, c: C.muted });
  s += T(649, 240, 'What weight did each carry?', { a: 'middle', s: 13, c: C.muted });
  s += T(649, 258, 'The label does not record it.', { a: 'middle', s: 13, c: C.muted });
  add('What goes wrong today', 'f3', 'One bit, many reasons', 'Illustration',
    'A person reads answers 1 and 7 and picks answer 1. They had reasons on both sides, and some pulled the other way. The preference label keeps only the winner. A reward model trained on these labels has to guess which reasons mattered.',
    svg(W, H, s, 'Six reasons on both sides collapse into one preference bit'));
}

// 4. HelpSteer2-format example
{
  const W = 760, H = 330; let s = '';
  const attrs = ['helpfulness', 'correctness', 'coherence', 'complexity', 'verbosity'];
  const ac = [C.p1, C.p1, C.p1, C.p3, C.p3];
  const rows = [['A', [4, 4, 4, 2, 1], C.gprl], ['B', [2, 2, 3, 2, 4], C.hack]];
  attrs.forEach((a, k) => s += T(150 + k * 100, 40, a, { a: 'middle', s: 13, c: ac[k], i: 1 }));
  s += L_(103, 26, 103, 150, C.rule);
  rows.forEach(([n, r, rc], ri) => {
    const y = 80 + ri * 52;
    s += T(30, y + 5, `response <tspan font-style="italic">${n}</tspan>`, { s: 15, c: rc });
    r.forEach((v, k) => { for (let d = 0; d < 4; d++) s += Ci(150 + k * 100 - 21 + d * 14, y, 5, { f: d < v ? ac[k] : 'none', s: ac[k], sw: 1, op: d < v ? 1 : 0.5 }); });
  });
  s += T(150 + 50, 174, 'quality', { a: 'middle', s: 12, c: C.p1 });
  s += `<path d="M110,148 v6 h182 v-6" fill="none" stroke="${C.p1}"/>`;
  s += T(150 + 350, 174, 'style', { a: 'middle', s: 12, c: C.p3 });
  s += `<path d="M412,148 v6 h178 v-6" fill="none" stroke="${C.p3}"/>`;
  s += A(620, 106, 652, 106, { c: C.muted });
  s += R_(656, 82, 92, 48, { f: C.surf, s: C.ink, r: 6 });
  s += T(702, 112, 'A ≻ B', { a: 'middle', s: 17, i: 1 });
  s += T(702, 146, 'the preference', { a: 'middle', s: 11.5, c: C.muted, i: 1 });
  // real correlations
  s += L_(20, 192, 740, 192, C.rule);
  s += T(20, 218, 'In the real HelpSteer2 ratings, how closely helpfulness moves with', { s: 14 });
  const bars = [['correctness', 0.94, C.p1], ['verbosity', 0.06, C.p3]];
  bars.forEach(([t, v, c], i) => {
    const y = 246 + i * 34;
    s += T(126, y + 5, t, { a: 'end', s: 14, c, i: 1 });
    s += R_(140, y - 8, 520, 16, { f: C.grid, r: 3 });
    s += R_(140, y - 8, 520 * v, 16, { f: c, r: 3 });
    s += T(140 + 520 * v + 8, y + 5, v.toFixed(2), { s: 14, w: 600, c });
  });
  add('What goes wrong today', 'f4', 'A HelpSteer2 example', 'Illustration, real numbers below',
    'HelpSteer2 asks people for more than a winner. Each answer gets five ratings from 0 to 4. The top half shows our answers 1 and 7 rated in that format (made up). The bottom half is real. Helpfulness moves with correctness at 0.94 and with verbosity at only 0.06, so the data itself says quality and style are two different things.',
    svg(W, H, s, 'Five HelpSteer2 ratings for two answers, and the real correlations 0.94 and 0.06'));
}

// 5. one ruler
{
  const W = 760, H = 330; let s = '';
  const wts = [0.45, 0.25, 0.9];
  const order = names.map((n, i) => i).sort((a, b) => ex.judge[b] - ex.judge[a]);
  const x0 = 380, sc = 560;
  s += T(20, 26, 'The judge’s score, split into what paid for it', { s: 14 });
  [['substance × 0.45', C.p1], ['clarity × 0.25', C.p2], ['style and length × 0.90', C.p3]].forEach(([t, c], k) => { s += R_(380 + k * 130 - 60, 40, 10, 10, { f: c, r: 2 }) + T(380 + k * 130 - 45, 49, t, { s: 12, c }); });
  order.forEach((i, r) => {
    const y = 78 + r * 30, n = names[i];
    s += T(40, y + 5, yn(n), { s: 14, c: ansColor(n) === C.other ? C.ink : ansColor(n) });
    s += T(70, y + 5, answersMeta[n].tags.join(', '), { s: 11.5, c: C.muted });
    let pos = x0, neg = x0;
    for (let l = 0; l < K; l++) {
      const v = wts[l] * ex.shat[l][i] * sc;
      if (v >= 0) { s += R_(pos, y - 7, v, 14, { f: PC[l], r: 0, op: 0.85 }); pos += v; } else { neg += v; s += R_(neg, y - 7, -v, 14, { f: PC[l], r: 0, op: 0.85 }); }
    }
    const tx = x0 + ex.judge[i] * sc;
    s += `<path d="M${p(tx)},${y - 11} l5,-6 h-10z" fill="${C.ink}"/>`;
    s += T(Math.max(pos, x0) + 8, y + 5, sg(ex.judge[i]), { s: 12, w: r === 0 ? 700 : 400, sans: 1 });
    if (r === 0) s += T(Math.max(pos, x0) + 52, y + 5, '← ranked first', { s: 12.5, c: C.hack, i: 1 });
  });
  s += L_(x0, 64, x0, 316, C.axis);
  s += T(x0, 326, '0', { a: 'middle', s: 10.5, c: C.muted, sans: 1 });
  add('What goes wrong today', 'f5', 'Where a single score goes wrong: one ruler', 'Illustration',
    'A scalar judge puts all eight answers on one line. This one, like many learned judges, pays well for style and length. Answer 7 comes out on top with a weak core, because its style points cover its losses. The ▾ marks the total. The judge never tells you how the total was made.',
    svg(W, H, s, 'Stacked bars of judge score contributions; answer 7 on top'));
}

// 6. a line cannot hold a circle
{
  const W = 760, H = 290; let s = '';
  const readers = [['reader 1 cares about substance', 'A ≻ B ≻ C', C.p1], ['reader 2 cares about clarity', 'B ≻ C ≻ A', C.p2], ['reader 3 cares about style', 'C ≻ A ≻ B', C.p3]];
  readers.forEach(([t, r, c], i) => { const y = 60 + i * 52; s += Ci(30, y - 4, 5, { f: c }) + T(44, y, t, { s: 13, c: C.muted }) + T(44, y + 20, r, { s: 17, i: 1 }); });
  // triangle
  const P = { A: [380, 60], B: [470, 215], C: [290, 215] };
  const edge = (a, b, lab) => {
    const [x1, y1] = P[a], [x2, y2] = P[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const gx = 380, gy = 163, hx = (x1 + x2) / 2, hy = (y1 + y2) / 2, nl = Math.hypot(hx - gx, hy - gy), nx = (hx - gx) / nl, ny = (hy - gy) / nl;
    const mx = hx + nx * 22, my = hy + ny * 22;
    return QA(x1 + ux * 20, y1 + uy * 20, mx, my, x2 - ux * 22, y2 - uy * 22, { w: 1.6 }) + T(hx + nx * 30, hy + ny * 30 + 4, lab, { a: 'middle', s: 11.5, c: C.muted, i: 1 });
  };
  s += edge('A', 'B', '2 of 3') + edge('B', 'C', '2 of 3') + edge('C', 'A', '2 of 3');
  Object.entries(P).forEach(([k, [x, y]]) => { s += Ci(x, y, 15, { f: C.surf, s: C.ink, sw: 1.2 }) + T(x, y + 6, k, { a: 'middle', s: 17, i: 1 }); });
  s += T(380, 270, 'majority vote: a circle', { a: 'middle', s: 13, c: C.muted, i: 1 });
  // a line
  const lx = 640; s += A(lx, 240, lx, 40, { c: C.axis });
  s += T(lx, 30, 'score', { a: 'middle', s: 12, c: C.muted, i: 1 });
  const ly = { A: 70, B: 140, C: 210 };
  Object.entries(ly).forEach(([k, y]) => { s += Ci(lx, y, 13, { f: C.surf, s: C.ink, sw: 1.2 }) + T(lx, y + 6, k, { a: 'middle', s: 16, i: 1 }); });
  s += T(lx + 24, 109, '✓', { s: 15, c: C.gprl }) + T(lx + 24, 179, '✓', { s: 15, c: C.gprl });
  s += QA(lx - 15, 205, lx - 80, 140, lx - 15, 75, { c: C.hack, dash: '4 4', w: 1.5 });
  s += T(lx - 70, 145, '✗', { s: 18, c: C.hack, a: 'middle' });
  s += T(lx - 50, 270, 'C ≻ A is violated', { a: 'middle', s: 13, c: C.hack, i: 1 });
  add('What goes wrong today', 'f6', 'Where a single score goes wrong: a line cannot hold a circle', 'Illustration',
    'Three readers each care about one thing. Each pair has a clear majority, and the three majorities chase each other in a circle. A single score has to put A, B and C in a fixed order, so at least one majority has to be wrong. Each plane in GPRL can hold a circle like this.',
    svg(W, H, s, 'Three readers produce a cyclic majority that a single score line cannot hold'));
}

// 7. longer wins (real)
{
  const W = 760, H = 350; let s = '';
  const llama = [['DPO', 1837, 40.30], ['SimPO', 1825, 44.70], ['SPPO', 2136, 40.01], ['SPPO', 2498, 36.06], ['SPPO', 1948, 42.55], ['SPPO', 2385, 39.45], ['GPO', 2151, 42.21], ['GPO', 2582, 37.74], ['GPO', 1969, 40.37], ['GPO', 3249, 38.98], ['GRPO', 1925, 39.87], ['GRPO', 1893, 41.92], ['GPRL', 1699, 51.08], ['GPRL', 1600, 56.51]];
  const gemma = [['DPO', 1985, 62.10], ['SimPO', 1845, 67.20], ['SPPO', 2012, 60.84], ['SPPO', 2329, 61.20], ['GPO', 2045, 59.45], ['GPO', 2452, 60.35], ['GRPO', 1940, 61.75], ['GPRL', 1791, 74.31]];
  const panel = (x0, title, pts, xr, yr, xt, yt) => {
    const ax = axes(x0, 60, 290, 220, xr, yr, { xt, yt, xf: v => v.toLocaleString('en-US'), xl: 'average response length (characters)', yl: 'length-controlled win rate' });
    let q = ax.s + T(x0, 24, title, { s: 14, w: 600 });
    pts.forEach(([m, x, y]) => {
      const g = m === 'GPRL';
      q += Ci(ax.X(x), ax.Y(y), g ? 6 : 4.5, { f: g ? C.gprl : mix(C.surf, C.ink, 0.35), s: C.surf, sw: 1 });
    });
    const best = pts.filter(d => d[0] === 'GPRL').sort((a, b) => b[2] - a[2])[0];
    q += T(ax.X(best[1]) + 10, ax.Y(best[2]) + 4, `GPRL ${best[2].toFixed(2)}`, { s: 13, c: C.gprl, w: 600 });
    return q;
  };
  s += panel(60, 'Llama-3-8B-Instruct', llama, [1500, 3300], [34, 60], [1500, 2000, 2500, 3000], [35, 40, 45, 50, 55, 60]);
  s += panel(440, 'Gemma-2-9B-it', gemma, [1700, 2500], [58, 76], [1700, 1900, 2100, 2300, 2500], [60, 65, 70, 75]);
  s += T(60, 340, 'AlpacaEval 2.0. Grey dots are DPO, SimPO, SPPO, GPO and GRPO, once for each preference model.', { s: 11.5, c: C.muted });
  add('What goes wrong today', 'f7', 'The others write more, and win less', 'Real data · Table 1',
    'Every method from the paper’s main table. Baselines that use a preference model drift to longer answers, up to 3,249 characters. GPRL is the shortest on both base models (1,600 and 1,791 characters) and has the highest length-controlled win rate.',
    svg(W, H, s, 'Scatter of win rate against length; GPRL is shortest and highest on both base models'));
}

// 8. Goodhart
{
  const W = 760, H = 270; let s = '';
  const ax = axes(40, 30, 590, 180, [0, 1], [0, 1], { xl: 'training steps →' });
  s += ax.s;
  const N = 80; let j = '', q = '';
  for (let k = 0; k <= N; k++) {
    const t = k / N, jy = 0.12 + 0.82 * (1 - Math.exp(-2.6 * t)), qy = 0.12 + 0.62 * Math.sin(Math.min(1, t / 0.55) * Math.PI / 2) - (t > 0.55 ? 0.95 * (t - 0.55) ** 1.4 : 0);
    j += `${k ? 'L' : 'M'}${p(ax.X(t))},${p(ax.Y(jy))}`; q += `${k ? 'L' : 'M'}${p(ax.X(t))},${p(ax.Y(qy))}`;
  }
  s += `<path d="${j}" fill="none" stroke="${C.hack}" stroke-width="2.2"/><path d="${q}" fill="none" stroke="${C.gprl}" stroke-width="2.2"/>`;
  s += T(ax.X(1) + 6, ax.Y(0.93), 'judge score', { s: 13, c: C.hack, i: 1 });
  s += T(ax.X(1) + 6, ax.Y(0.38), 'what people want', { s: 13, c: C.gprl, i: 1 });
  s += L_(ax.X(0.55), 30, ax.X(0.55), 210, C.axis, { dash: '3 4' });
  s += T(ax.X(0.57), ax.Y(0.2), 'past this point, the score rises', { s: 12.5, c: C.muted, i: 1 }) + T(ax.X(0.57), ax.Y(0.2) + 16, 'through style, not substance', { s: 12.5, c: C.muted, i: 1 });
  add('What goes wrong today', 'f8', 'The score climbs, the answers don’t', 'Illustration',
    'Reward hacking in one sketch. Early on, a higher judge score means better answers. Later, the policy finds cheap ways to please the judge, and the two curves part. With a single score you cannot see the moment it happens.',
    svg(W, H, s, 'Judge score keeps rising while true quality peaks and falls'));
}

// 9. GRPO on the example
{
  const W = 760, H = 300; let s = '';
  const m = mean(ex.judge), sd = std(ex.judge);
  const ax = axes(80, 40, 260, 210, [-0.4, 0.4], [0, 9], { xt: [-0.4, -0.2, 0, 0.2, 0.4], xf: v => fx(v, 1), xl: 'judge score' });
  s += `<rect x="${p(ax.X(m - sd))}" y="40" width="${p(ax.X(m + sd) - ax.X(m - sd))}" height="210" fill="${mix(C.surf, C.ink, 0.06)}"/>`;
  s += L_(ax.X(m), 40, ax.X(m), 250, C.ink, { dash: '3 3' }) + T(ax.X(m), 32, 'mean', { a: 'middle', s: 11.5, c: C.muted, i: 1 });
  s += T(ax.X(m + sd) + 4, 54, '±1 spread', { s: 11.5, c: C.muted, i: 1 });
  s += ax.s;
  names.forEach((n, i) => { const y = ax.Y(8 - i); s += Ci(ax.X(ex.judge[i]), y, 5, { f: ansColor(n) === C.other ? C.ink : ansColor(n) }) + T(64, y + 4, yn(n), { s: 13, a: 'end', c: ansColor(n) === C.other ? C.ink : ansColor(n) }); });
  s += A(360, 145, 410, 145, { c: C.muted }) + T(385, 134, 'subtract mean,', { a: 'middle', s: 11, c: C.muted }) + T(385, 166, 'divide by spread', { a: 'middle', s: 11, c: C.muted });
  const bx = 580, bs = 70;
  s += T(bx, 30, 'advantage of each response', { a: 'middle', s: 12.5, c: C.muted });
  s += L_(bx, 40, bx, 250, C.axis);
  names.forEach((n, i) => {
    const y = 40 + (8 - (8 - i)) * 26.25 + 13 - 8, v = judgeAdv[i], c = ansColor(n) === C.other ? mix(C.surf, C.ink, 0.45) : ansColor(n);
    const yy = ax.Y(8 - i) - 7;
    s += R_(Math.min(bx, bx + v * bs), yy, Math.abs(v * bs), 14, { f: c, r: 1 });
    s += T(v >= 0 ? bx + v * bs + 6 : bx + v * bs - 6, yy + 11, sg(v), { s: 11.5, a: v >= 0 ? 'start' : 'end', sans: 1, w: n === 'y7' ? 700 : 400 });
  });
  add('How RL learns from a score', 'f9', 'GRPO on our eight answers', 'Illustration',
    'GRPO needs no value network. It scores the eight answers, takes the group mean and spread, and pushes each answer by how far it sits from the mean. With the judge from Figure 5, answer 7 gets the strongest push, so the policy learns to write more like answer 7.',
    svg(W, H, s, 'Judge scores, mean and spread, then advantages; answer 7 pushed hardest'));
}

// 10. one answer to three arrows
{
  const W = 860, H = 350; let s = '';
  const a = ex.answers.y1;
  s += R_(20, 108, 124, 104, { f: C.surf, s: C.gprl, r: 6 });
  s += T(32, 132, `response ${Y(1)}`, { s: 14, c: C.gprl });
  s += wrap(32, 154, ['“Your starter is', 'hungry. Discard all', 'but 50 g, feed it…”'], { s: 11.5, i: 1, c: C.muted, lh: 15 });
  s += A(148, 160, 176, 160, { c: C.muted }) + T(162, 150, 'GPM', { a: 'middle', s: 11, c: C.muted });
  const v = []; for (let l = 0; l < K; l++) v.push([a.rho[l] * Math.cos(rad(a.phi[l])), a.rho[l] * Math.sin(rad(a.phi[l]))]);
  s += `<path d="M190,52 h-6 v216 h6 M246,52 h6 v216 h-6" fill="none" stroke="${C.ink}" stroke-width="1.2"/>`;
  v.forEach((pr, l) => {
    pr.forEach((x, k) => { const y = 78 + (l * 2 + k) * 34; s += T(218, y + 5, fx(x), { a: 'middle', s: 15, c: PC[l], sans: 1 }); });
    const y0 = 78 + l * 68;
    s += `<path d="M258,${y0 - 6} q6,0 6,8 v18 q0,8 6,8 q-6,0 -6,8 v18 q0,8 -6,8" fill="none" stroke="${PC[l]}" stroke-width="1"/>`.replace(/v18 q0,8 6,8 q-6,0 -6,8 v18/, 'v14 q0,8 6,8 q-6,0 -6,8 v14');
    s += T(276, y0 + 22, `plane ${l + 1}`, { s: 12, c: PC[l], i: 1 });
  });
  s += T(218, 292, 'six numbers', { a: 'middle', s: 11.5, c: C.muted, i: 1 });
  const R = 72;
  v.forEach((pr, l) => {
    const cx = 400 + l * 178, cy = 165;
    s += plane(cx, cy, R, { c: PC[l], title: `plane ${l + 1}, ${PN[l]}`, ts: 13 });
    const [tx, ty] = tip(a.phi[l], a.rho[l], cx, cy, R);
    s += L_(tx, ty, tx, cy, PC[l], { dash: '2 3' }) + L_(tx, ty, cx, ty, PC[l], { dash: '2 3' });
    s += T(tx, cy + (pr[1] >= 0 ? 14 : -6), fx(pr[0]), { a: 'middle', s: 10.5, c: PC[l], sans: 1 });
    s += T(cx + (pr[0] >= 0 ? -5 : 5), ty + 4, fx(pr[1]), { a: pr[0] >= 0 ? 'end' : 'start', s: 10.5, c: PC[l], sans: 1 });
    const ar = 16, ph = rad(a.phi[l]);
    s += `<path d="M${cx + ar},${cy} A${ar},${ar} 0 0 0 ${p(cx + ar * Math.cos(ph))},${p(cy - ar * Math.sin(ph))}" fill="none" stroke="${C.ink}" stroke-width="0.9"/>`;
    s += A(cx, cy, tx, ty, { c: PC[l], w: 2.4 });
    s += T(cx, cy + R + 26, `angle φ<tspan font-size="0.7em" dy="0.3em">${l + 1}</tspan><tspan dy="-0.3em"> = ${a.phi[l]}°</tspan>`, { a: 'middle', s: 13, c: C.ink });
    s += T(cx, cy + R + 44, `length ρ<tspan font-size="0.7em" dy="0.3em">${l + 1}</tspan><tspan dy="-0.3em"> = ${a.rho[l].toFixed(2)}</tspan>`, { a: 'middle', s: 13, c: PC[l] });
  });
  const bx = 400, bw = 380, by = 312;
  s += T(bx - 12, by + 12, 'squared lengths', { a: 'end', s: 12.5, c: C.muted, i: 1 });
  let x = bx; a.rho.forEach((r, l) => { const w = bw * r * r; s += R_(x, by, w - 2, 16, { f: PC[l], r: 2 }) + T(x + w / 2 - 1, by + 12, (r * r).toFixed(2), { a: 'middle', s: 11, c: C.surf, sans: 1, w: 600 }); x += w; });
  s += T(bx + bw + 8, by + 13, '= 1', { s: 14 });
  add('Subspace vectors, step by step', 'f10', 'From one answer to three arrows', 'Illustration',
    'The GPM reads an answer and writes six numbers. Read them in pairs and you get three arrows, one per plane. The angle says where the answer stands in that plane. The length says how much that plane matters for this answer. The squared lengths always add up to 1, so an answer cannot be long in every plane. The planes have no names. We label them only to help you read.',
    svg(W, H, s, 'Answer 1 as a six number vector drawn as three arrows on three planes'));
}

// 11. all eight on the planes
{
  const W = 800, H = 340; let s = '';
  const R = 92;
  for (let l = 0; l < K; l++) {
    const cx = 140 + l * 262, cy = 200;
    s += plane(cx, cy, R, { c: PC[l], title: `plane ${l + 1}, ${PN[l]}`, ahead: true, fill: mix(C.surf, PC[l], 0.04), tgap: 48 });
    s += vecs(ex.answers, l, cx, cy, R, { ring: 11 });
  }
  add('Subspace vectors, step by step', 'f11', 'The whole group on three planes', 'Illustration',
    'All eight answers, each drawn as three arrows. Inside a plane, an arrow further round in the direction of “ahead” beats the arrows behind it, and longer arrows count for more. On substance, answer 1 leads and answer 7 sits far behind. On style, answer 7 is the long arrow out in front.',
    svg(W, H, s, 'Eight answers as arrows on each of three planes'));
}

// 12. signed area
{
  const W = 760, H = 340; let s = '';
  const R = 120;
  [[0, 190], [2, 570]].forEach(([l, cx]) => {
    const cy = 175, a = ex.answers.y1, b = ex.answers.y7;
    const [ax_, ay] = tip(a.phi[l], a.rho[l], cx, cy, R), [bx, by] = tip(b.phi[l], b.rho[l], cx, cy, R);
    const val = ex.S[l][0][6], c = val >= 0 ? C.gprl : C.hack;
    s += plane(cx, cy, R, { c: PC[l], title: `plane ${l + 1}, ${PN[l]}`, ahead: true });
    s += `<path d="M${cx},${cy} L${p(ax_)},${p(ay)} L${p(ax_ + bx - cx)},${p(ay + by - cy)} L${p(bx)},${p(by)}Z" fill="${c}" fill-opacity="0.16" stroke="${c}" stroke-opacity="0.5" stroke-dasharray="3 3"/>`;
    s += A(cx, cy, ax_, ay, { c: C.gprl, w: 2.2 }) + A(cx, cy, bx, by, { c: C.hack, w: 2.2 });
    const lab = (x, y, n, c2) => { const ux = x - cx, uy = y - cy, L = Math.hypot(ux, uy); return T(x + ux / L * 14, y + uy / L * 14 + 5, yn(n), { s: 15, c: c2, a: ux > 10 ? 'start' : ux < -10 ? 'end' : 'middle' }); };
    s += lab(ax_, ay, 'y1', C.gprl) + lab(bx, by, 'y7', C.hack);
    s += T(cx, cy + R + 40, `area = ${sg(val)}`, { a: 'middle', s: 16, c, w: 600 });
    s += T(cx, cy + R + 60, val >= 0 ? `${Y(1)} is ahead on ${PN[l]}` : `${Y(7)} is ahead on ${PN[l]}`, { a: 'middle', s: 13, c: C.muted });
  });
  add('Subspace vectors, step by step', 'f12', 'A comparison is a signed area', 'Illustration',
    'To compare two answers in a plane, take their two arrows and draw the parallelogram they span. Its area is the score. The sign says who is ahead, and the size says by how much. Swap the two answers and the sign flips, so the scores are fair by construction. In math, the score is ρ<sub>i</sub>ρ<sub>j</sub> sin(φ<sub>i</sub> − φ<sub>j</sub>), the 2D cross product. Answer 1 wins on substance (+0.17). Answer 7 wins on style (−0.40).',
    svg(W, H, s, 'Parallelograms between answers 1 and 7 on plane 1 and plane 3, with opposite signs'));
}

// 13. a plane can hold a circle
{
  const W = 760, H = 290; let s = '';
  const cx = 190, cy = 150, R = 100;
  s += plane(cx, cy, R, {});
  const P = { A: 210, B: 90, C: 330 };
  Object.entries(P).forEach(([k, ph]) => {
    const [x, y] = tip(ph, 1, cx, cy, R);
    s += A(cx, cy, x, y, { c: C.ink, w: 2 });
    s += T(cx + (R + 16) * Math.cos(rad(ph)), cy - (R + 16) * Math.sin(rad(ph)) + 6, k, { a: 'middle', s: 18, i: 1 });
  });
  // beats arrows along the circle (clockwise: A beats B means A is 120 deg counter-clockwise of B)
  [[210, 90], [90, 330], [330, 210]].forEach(([from, to]) => {
    const r = R * 0.62, a1 = rad(from - 22), a2 = rad(from - 98);
    const x1 = cx + r * Math.cos(a1), y1 = cy - r * Math.sin(a1), x2 = cx + r * Math.cos(a2), y2 = cy - r * Math.sin(a2);
    s += `<path d="M${p(x1)},${p(y1)} A${r},${r} 0 0 1 ${p(x2)},${p(y2)}" fill="none" stroke="${C.gprl}" stroke-width="1.4"/>` + head(x2, y2, Math.atan2(Math.cos(a2), Math.sin(a2)), C.gprl, 8);
  });
  s += T(cx, 280, 'each vector is preferred to the next', { a: 'middle', s: 12.5, c: C.gprl, i: 1 });
  // matrix
  const M = [[0, 0.87, -0.87], [-0.87, 0, 0.87], [0.87, -0.87, 0]], ks = ['A', 'B', 'C'];
  const mx0 = 470, my0 = 70, cs = 56;
  ks.forEach((k, i) => { s += T(mx0 + i * cs + cs / 2, my0 - 10, k, { a: 'middle', s: 15, i: 1 }) + T(mx0 - 12, my0 + i * cs + cs / 2 + 5, k, { a: 'end', s: 15, i: 1 }); });
  M.forEach((row, i) => row.forEach((v, j) => {
    s += R_(mx0 + j * cs, my0 + i * cs, cs - 3, cs - 3, { f: i === j ? C.grid : v > 0 ? mix(C.surf, C.gprl, 0.55) : mix(C.surf, C.hack, 0.4), r: 3 });
    s += T(mx0 + j * cs + cs / 2 - 1.5, my0 + i * cs + cs / 2 + 4, i === j ? '0' : sg(v), { a: 'middle', s: 12.5, sans: 1 });
  }));
  s += T(mx0 + 3 * cs + 14, my0 - 10, 'row mean', { s: 12, c: C.muted, i: 1 });
  ks.forEach((k, i) => { s += T(mx0 + 3 * cs + 30, my0 + i * cs + cs / 2 + 5, '0.00', { a: 'middle', s: 13, sans: 1, w: 600 }); });
  s += wrap(mx0, my0 + 3 * cs + 26, ['Every pair has a clear winner,', 'yet nobody is best overall.'], { s: 13, c: C.muted, i: 1, lh: 17 });
  add('Subspace vectors, step by step', 'f13', 'A plane can hold a circle', 'Illustration',
    'Put three arrows of equal length 120° apart. Each pair has a winner (signed area +0.87), and the wins go round in a circle, the same circle as in Figure 6. A single score cannot do this. The row means are all zero, which is exactly the right summary for a tie that goes round.',
    svg(W, H, s, 'Three arrows 120 degrees apart represent a preference cycle; the score matrix rows average to zero'));
}

// 14. round robin in every plane
{
  const W = 820, H = 330; let s = '';
  const cs = 21, mx = Math.max(...ex.S.flat(2).map(Math.abs));
  for (let l = 0; l < K; l++) {
    const x0 = 40 + l * 268, y0 = 70;
    s += T(x0 + 4 * cs, 30, `plane ${l + 1}, ${PN[l]}`, { a: 'middle', s: 13.5, c: PC[l], i: 1 });
    names.forEach((n, j) => { s += T(x0 + j * cs + cs / 2, y0 - 8, yn(n), { a: 'middle', s: 10.5, c: ansColor(n) === C.other ? C.muted : ansColor(n) }); });
    names.forEach((n, i) => {
      s += T(x0 - 5, y0 + i * cs + cs / 2 + 4, yn(n), { a: 'end', s: 10.5, c: ansColor(n) === C.other ? C.muted : ansColor(n) });
      for (let j = 0; j < G; j++) {
        const v = ex.S[l][i][j];
        const f = i === j ? C.grid : v >= 0 ? mix(C.surf, PC[l], Math.min(1, v / mx)) : mix(C.surf, C.hack, Math.min(1, -v / mx) * 0.7);
        s += R_(x0 + j * cs, y0 + i * cs, cs - 2, cs - 2, { f, r: 2 });
      }
      const v = ex.shat[l][i];
      s += T(x0 + G * cs + 30, y0 + i * cs + cs / 2 + 4, sg(v), { a: 'middle', s: 11, sans: 1, w: n === 'y1' || n === 'y7' ? 700 : 400, c: n === 'y1' ? C.gprl : n === 'y7' ? C.hack : C.ink });
    });
    s += T(x0 + G * cs + 30, y0 - 8, 'mean', { a: 'middle', s: 10.5, c: C.muted, i: 1 });
    s += `<path d="M${x0 + G * cs + 6},${y0 + 2} v${G * cs - 6}" stroke="${C.rule}"/>`;
  }
  s += R_(260, 268, 14, 14, { f: mix(C.surf, C.p1, 0.85), r: 2 }) + T(280, 279, 'row response is preferred', { s: 12, c: C.muted });
  s += R_(440, 268, 14, 14, { f: mix(C.surf, C.hack, 0.6), r: 2 }) + T(460, 279, 'row response is not preferred', { s: 12, c: C.muted });
  s += T(410, 310, 'mean = the row’s average signed area against the other seven', { a: 'middle', s: 12, c: C.muted, i: 1 });
  add('Subspace vectors, step by step', 'f14', 'A round robin in every plane', 'Illustration',
    'Every answer meets every other answer in every plane, 56 games per plane. Each cell is a signed area from Figure 12. Averaging a row gives that answer’s score in that plane. Answer 1 tops substance and clarity. Answer 7 tops style.',
    svg(W, H, s, 'Three 8 by 8 score matrices with row means'));
}

// 15. one scale per plane
{
  const W = 780, H = 360; let s = '';
  const ax = axes(100, 40, 300, 180, [-0.45, 0.45], [0, 3], { xt: [-0.4, -0.2, 0, 0.2, 0.4], xf: v => fx(v, 1), xl: 'raw score in the plane' });
  s += ax.s;
  for (let l = 0; l < K; l++) {
    const y = 40 + 30 + l * 60, xs = ex.shat[l];
    s += T(80, y + 3, `plane ${l + 1}`, { a: 'end', s: 12.5, c: PC[l], i: 1 });
    const lo = Math.min(...xs), hi = Math.max(...xs);
    s += L_(ax.X(lo), y, ax.X(hi), y, mix(C.surf, PC[l], 0.4), { w: 6, cap: 1 });
    xs.forEach((v, i) => { const n = names[i]; s += Ci(ax.X(v), y, n === 'y1' || n === 'y7' ? 5 : 3.5, { f: n === 'y1' ? C.gprl : n === 'y7' ? C.hack : PC[l], s: C.surf, sw: 1 }); });
    s += T(80, y + 19, `spread ${ex.sigma[l].toFixed(2)}`, { a: 'end', s: 11, c: C.muted, sans: 1 });
  }
  const bars = (x0, title, vals, c0) => {
    let q = T(x0 + 70, 40, title, { a: 'middle', s: 13, w: 600 });
    const mxv = 4, sc = 60, win = vals.indexOf(Math.max(...vals));
    q += L_(x0 + 70, 52, x0 + 70, 290, C.axis);
    names.forEach((n, i) => {
      const y = 58 + i * 29, v = vals[i];
      q += T(x0 - 4, y + 12, yn(n), { a: 'end', s: 12, c: ansColor(n) === C.other ? C.muted : ansColor(n) });
      q += R_(Math.min(x0 + 70, x0 + 70 + v / mxv * sc), y + 2, Math.abs(v / mxv * sc), 14, { f: i === win ? (n === 'y7' ? C.hack : C.gprl) : mix(C.surf, C.ink, 0.25), r: 1 });
      if (i === win) q += T(x0 + 70 + v / mxv * sc + 5, y + 13, 'top', { s: 11, c: n === 'y7' ? C.hack : C.gprl, i: 1 });
    });
    return q;
  };
  s += bars(490, 'one shared scale', ex.pooled);
  s += bars(650, 'a scale per plane', ex.gprl);
  s += T(625, 325, 'total advantage', { a: 'middle', s: 12, c: C.muted, i: 1 });
  add('Subspace vectors, step by step', 'f15', 'One scale per plane', 'Illustration',
    'Raw scores spread out more on some planes than others. Here the spread on clarity is 0.10 and on style it is 0.21. If you scale everything with one shared ruler, the wide plane shouts over the quiet one, and the style plane hands answer 7 the top spot. GPRL scales each plane by its own spread before adding. Now every plane has the same voice, and answer 1 comes out on top.',
    svg(W, H, s, 'Raw scores per plane with different spreads; pooled scaling picks answer 7, per plane scaling picks answer 1'));
}

// 16. three rankings
{
  const W = 760, H = 330; let s = '';
  const cols = [['single-score judge', ex.judge], ['one shared scale', ex.pooled], ['GPRL', ex.gprl]];
  const xs = [150, 380, 610];
  const rank = v => { const o = v.map((x, i) => i).sort((a, b) => v[b] - v[a]); const r = []; o.forEach((i, k) => r[i] = k); return r; };
  const ranks = cols.map(c => rank(c[1]));
  const y = k => 70 + k * 31;
  names.forEach((n, i) => {
    const c = ansColor(n), hi = n === 'y1' || n === 'y7';
    for (let k = 0; k < 2; k++) s += `<path d="M${xs[k] + 36},${y(ranks[k][i])} C${xs[k] + 115},${y(ranks[k][i])} ${xs[k + 1] - 115},${y(ranks[k + 1][i])} ${xs[k + 1] - 36},${y(ranks[k + 1][i])}" fill="none" stroke="${c}" stroke-width="${hi ? 2.6 : 1.2}" opacity="${hi ? 1 : 0.6}"/>`;
  });
  cols.forEach(([t], k) => {
    s += T(xs[k], 36, t, { a: 'middle', s: 14, w: 600, c: k === 2 ? C.gprl : C.ink });
    names.forEach((n, i) => {
      const c = ansColor(n), hi = n === 'y1' || n === 'y7';
      s += R_(xs[k] - 34, y(ranks[k][i]) - 11, 68, 22, { f: hi ? mix(C.surf, c, 0.14) : C.surf, s: hi ? c : C.rule, r: 11 });
      s += T(xs[k], y(ranks[k][i]) + 5, yn(n), { a: 'middle', s: 14, c: hi ? c : C.ink });
    });
  });
  s += T(40, y(0) + 5, '1st', { s: 12, c: C.muted, sans: 1 }) + T(40, y(7) + 5, '8th', { s: 12, c: C.muted, sans: 1 });
  add('Subspace vectors, step by step', 'f16', 'Three ways to rank the same eight answers', 'Illustration',
    'The same group, ranked three ways. The single-score judge and the shared scale both put answer 7 first. Per-plane scaling puts answer 1 first and drops answer 7 to third place. Answer 7 still beats the vague and off-topic answers, which is fair.',
    svg(W, H, s, 'Bump chart of rankings under judge, pooled, and GPRL'));
}

// 17. why the one-trick answer loses (+ real Figure 9)
{
  const W = 800, H = 340; let s = '';
  const i1 = ix('y1'), i7 = ix('y7');
  const d = [0, 1, 2].map(l => ex.adv[l][i7] - ex.adv[l][i1]);
  const gain = d[2], loss = -(d[0] + d[1]);
  // seesaw
  const cx = 200, cy = 190, ang = Math.atan((loss - gain) / 14) , L = 150;
  const lx = cx - L * Math.cos(ang), ly = cy - L * Math.sin(ang) * -1, rx = cx + L * Math.cos(ang), ry = cy + L * Math.sin(ang);
  s += `<path d="M${cx},${cy} l-16,36 h32z" fill="${mix(C.surf, C.ink, 0.12)}" stroke="${C.ink}"/>`;
  s += L_(lx, cy - (ry - cy), rx, ry, C.ink, { w: 2.5, cap: 1 });
  const lpy = cy - (ry - cy);
  // left pan: gain (plane 3)
  s += L_(lx + 10, lpy, lx + 10, lpy - 40, C.axis) + R_(lx - 25, lpy - 40 - gain * 18, 70, gain * 18, { f: C.p3, r: 2 });
  s += T(lx + 10, lpy - 48 - gain * 18, `gain ${gain.toFixed(2)}`, { a: 'middle', s: 14, c: C.p3, w: 600 });
  s += T(lx + 10, lpy + 20, `${Y(7)} gain on style`, { a: 'middle', s: 12, c: C.muted });
  // right pan: losses stacked (plane 1 + plane 2)
  s += L_(rx - 10, ry, rx - 10, ry - 40, C.axis);
  let top = ry - 40;
  [0, 1].forEach(l => { const h = -d[l] * 18; s += R_(rx - 45, top - h, 70, h - 1, { f: PC[l], r: 2 }); top -= h; });
  s += T(rx - 10, top - 8, `loss ${loss.toFixed(2)}`, { a: 'middle', s: 14, c: C.p1, w: 600 });
  s += T(rx - 10, ry + 20, `${Y(7)} loss on substance and clarity`, { a: 'middle', s: 12, c: C.muted });
  s += T(cx, 32, `${Y(7)} against ${Y(1)}, per-plane advantages`, { a: 'middle', s: 13.5 });
  s += T(cx, 300, `${loss.toFixed(2)} > ${gain.toFixed(2)}, so ${Y(1, ' gets the larger advantage')}`, { a: 'middle', s: 14, c: C.gprl, w: 600 });
  // real Figure 9
  const ax = axes(470, 50, 300, 210, [0, 3], [0, 100], { yt: [0, 25, 50, 75, 100], yf: v => v + '%' });
  s += ax.s + T(470, 30, 'how often this happens in real training (8B run)', { s: 12.5, c: C.muted });
  const F9 = [[18.4, 83.1, 86.1], [21.7, 79.4, 82.6], [22.5, 81.2, 84.0]];
  const fc = [mix(C.surf, C.ink, 0.3), C.gprl, mix(C.surf, C.gprl, 0.5)];
  F9.forEach((g, e) => {
    g.forEach((v, k) => { const x = ax.X(e + 0.18 + k * 0.22); s += R_(x, ax.Y(v), 0.2 * 100, ax.Y(0) - ax.Y(v), { f: fc[k], r: 1 }) + T(x + 10, ax.Y(v) - 4, v.toFixed(1), { a: 'middle', s: 10, sans: 1 }); });
    s += T(ax.X(e + 0.5), 278, `epoch ${[1, 3, 5][e]}`, { a: 'middle', s: 11.5, c: C.muted, sans: 1 });
  });
  [['pairs that gain on one plane and lose on all others', 0], ['of those, the condition holds', 1], ['of those, the balanced response ranks higher', 2]].forEach(([t, k]) => { s += R_(470, 296 + k * 15, 9, 9, { f: fc[k], r: 1 }) + T(484, 304 + k * 15, t, { s: 11, c: C.muted }); });
  add('Single-axis hacking', 'f17', 'Why the one-trick answer loses', 'Illustration (left) · Real data · Figure 9 (right)',
    'After per-plane scaling, answer 7 gains 2.55 on style but gives up 3.49 on substance and clarity. Its loss outweighs its gain, so answer 1 gets the bigger push. This is the paper’s Proposition 2. On the right are real numbers from training. About one pair in five is a “one-trick” pair, and for about 80% of those the condition holds and the balanced answer wins.',
    svg(W, H, s, 'Seesaw of gain 2.55 vs loss 3.49, and real frequencies of the condition'));
}

// drift helpers
const D0 = ex.drift;
function strips(x0, y0, w, shat, title, o = {}) {
  let s = T(x0, y0 - 14, title, { s: 13, w: 600 });
  const X = v => x0 + 60 + (v + 0.45) / 0.9 * (w - 60);
  s += L_(X(0), y0, X(0), y0 + 3 * 34 - 10, C.rule, { dash: '2 3' });
  shat.forEach((xs, l) => {
    const y = y0 + 8 + l * 34, lo = Math.min(...xs), hi = Math.max(...xs);
    s += T(x0 + 50, y + 4, `plane ${l + 1}`, { a: 'end', s: 12, c: PC[l], i: 1 });
    s += L_(X(lo), y, X(hi), y, mix(C.surf, PC[l], 0.35), { w: 8, cap: 1 });
    xs.forEach(v => { s += Ci(X(v), y, 3.4, { f: PC[l], s: C.surf, sw: 0.8 }); });
  });
  return s;
}
function alphaBar(x, y, w, al, label) {
  let s = T(x - 10, y + 12, label, { a: 'end', s: 12.5, c: C.muted, i: 1 });
  let xx = x; al.forEach((a, l) => { s += R_(xx, y, w * a - 1.5, 16, { f: PC[l], r: 1 }); if (a > 0.08) s += T(xx + w * a / 2, y + 12, a.toFixed(2), { a: 'middle', s: 11, c: C.surf, sans: 1, w: 600 }); xx += w * a; });
  return s;
}

// 18. where do the answers disagree?
{
  const W = 760, H = 270; let s = '';
  s += strips(30, 50, 360, ex.shat, 'scores of the eight responses at the start of training');
  s += A(410, 110, 450, 110, { c: C.muted });
  s += T(600, 66, 'share of the disagreement in each plane', { a: 'middle', s: 12.5, c: C.muted });
  s += alphaBar(470, 82, 270, ex.alpha, '');
  ['substance', 'clarity', 'style'].forEach((t, l) => { const x = 470 + 270 * (ex.alpha.slice(0, l).reduce((a, b) => a + b, 0) + ex.alpha[l] / 2); s += T(x, 118, t, { a: 'middle', s: 11.5, c: PC[l], i: 1 }); });
  s += T(600, 160, `α(0) = (${ex.alpha.map(a => a.toFixed(2)).join(', ')})`, { a: 'middle', s: 15, i: 1 });
  s += wrap(470, 200, ['A plane with no spread gives no learning signal.', 'A plane with a wide spread gives most of it.'], { s: 12.5, c: C.muted, lh: 17 });
  add('Drift monitoring, in depth', 'f18', 'Where do the answers disagree?', 'Illustration',
    'For each plane, measure how spread out the eight scores are. Turn the three spreads into shares that add up to one. This is α. It says where the learning signal comes from right now. Early on, our group gets 38% of its signal from substance, 12% from clarity and 50% from style.',
    svg(W, H, s, 'Score spreads per plane turned into variance shares alpha'));
}

// 19. the same prompt, later
{
  const W = 800, H = 400; let s = '';
  const R = 52;
  const pl = [[0, 'early', ex.answers, 90], [0, 'later', D0.answers, 250], [2, 'early', ex.answers, 450], [2, 'later', D0.answers, 610]];
  s += T(170, 26, 'plane 1, substance', { a: 'middle', s: 13.5, c: C.p1, i: 1 }) + T(530, 26, 'plane 3, style', { a: 'middle', s: 13.5, c: C.p3, i: 1 });
  pl.forEach(([l, t, ans, cx]) => {
    const cy = 112;
    s += plane(cx, cy, R, { c: PC[l] });
    s += vecs(ans, l, cx, cy, R, { labels: false, color: () => PC[l], hi: () => false });
    s += T(cx, cy + R + 24, t, { a: 'middle', s: 12.5, c: C.muted, i: 1 });
  });
  s += A(150, 112, 190, 112, { c: C.muted, op: 0.5 }) + A(510, 112, 550, 112, { c: C.muted, op: 0.5 });
  s += T(170, 206, 'vectors shrink and cluster', { a: 'middle', s: 12, c: C.p1 }) + T(530, 206, 'vectors grow and spread', { a: 'middle', s: 12, c: C.p3 });
  s += alphaBar(150, 240, 300, D0.alpha0, 'α early');
  s += alphaBar(150, 268, 300, D0.alphaT, 'α later');
  s += T(300, 312, 'style holds most of the signal', { a: 'middle', s: 12.5, c: C.p3, i: 1 });
  // gauge
  const gx = 640, gy = 330, gr = 92, maxD = 0.5;
  const ang = v => Math.PI * (1 - v / maxD);
  const arc = (v1, v2, c, w) => { const a1 = ang(v1), a2 = ang(v2); return `<path d="M${p(gx + gr * Math.cos(a1))},${p(gy - gr * Math.sin(a1))} A${gr},${gr} 0 0 1 ${p(gx + gr * Math.cos(a2))},${p(gy - gr * Math.sin(a2))}" fill="none" stroke="${c}" stroke-width="${w}"/>`; };
  s += arc(0, D0.tau, mix(C.surf, C.gprl, 0.45), 12) + arc(D0.tau, maxD, mix(C.surf, C.hack, 0.45), 12);
  [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(v => { const a = ang(v); s += T(gx + (gr + 16) * Math.cos(a), gy - (gr + 16) * Math.sin(a) + 4, v.toFixed(1), { a: 'middle', s: 10, c: C.muted, sans: 1 }); });
  const na = ang(D0.D);
  s += L_(gx, gy, gx + (gr - 14) * Math.cos(na), gy - (gr - 14) * Math.sin(na), C.ink, { w: 2.5, cap: 1 }) + Ci(gx, gy, 5, { f: C.ink });
  const ta = ang(D0.tau);
  s += L_(gx + (gr - 10) * Math.cos(ta), gy - (gr - 10) * Math.sin(ta), gx + (gr + 8) * Math.cos(ta), gy - (gr + 8) * Math.sin(ta), C.ink, { w: 1.5 });
  s += T(gx + (gr - 26) * Math.cos(ta) - 6, gy - (gr - 26) * Math.sin(ta), 'τ', { s: 14, i: 1 });
  s += T(gx, gy + 24, `D = ${D0.D.toFixed(2)}`, { a: 'middle', s: 17, w: 600, c: C.hack });
  s += T(gx, gy + 42, 'above τ = 0.2, so the controller acts', { a: 'middle', s: 11.5, c: C.muted, i: 1 });
  add('Drift monitoring, in depth', 'f19', 'The same prompt, later in a run that is being hacked', 'Illustration',
    'Later in a run with no controller, the policy has learned that style pays. All eight answers now say much the same thing, so their substance arrows bunch together, and only style tells them apart. The shares move from (0.38, 0.12, 0.50) to (0.06, 0.02, 0.92). D is the KL divergence between the two share bars, here 0.41. Past the threshold τ = 0.2, that counts as drift.',
    svg(W, H, s, 'Arrows bunch on substance and fan out on style; alpha shifts; drift gauge at 0.41 above tau'));
}

// 20. the controller turns two knobs
{
  const W = 800, H = 300; let s = '';
  s += T(30, 30, 'plane weights', { s: 14, w: 600 });
  const bw = 34, bx = 60, base = 220, sc = 100;
  D0.m.forEach((m, l) => {
    const x = bx + l * 90;
    s += R_(x, base - sc, bw, sc, { f: 'none', s: PC[l], dash: '3 3', r: 2 });
    s += R_(x + bw + 4, base - sc * m, bw, sc * m, { f: PC[l], r: 2 });
    s += T(x + bw + 4 + bw / 2, base - sc * m - 6, `×${m.toFixed(2)}`, { a: 'middle', s: 12.5, c: PC[l], w: 600, sans: 1 });
    s += T(x + bw + 2, base + 18, `plane ${l + 1}`, { a: 'middle', s: 12, c: PC[l], i: 1 });
  });
  s += L_(50, base, 330, base, C.axis);
  s += T(60, base + 42, 'dashed bars before, solid bars after', { s: 11.5, c: C.muted, i: 1 });
  // beta
  const kx = 400;
  s += T(kx, 30, 'KL weight β', { s: 14, w: 600 });
  const by = 120, bwid = 160, bmax = 0.02;
  s += L_(kx, by, kx + bwid, by, C.axis, { w: 2 });
  [0, 0.01, 0.02].forEach(v => { s += L_(kx + bwid * v / bmax, by - 4, kx + bwid * v / bmax, by + 4, C.axis) + T(kx + bwid * v / bmax, by + 20, v.toFixed(2), { a: 'middle', s: 10.5, c: C.muted, sans: 1 }); });
  s += Ci(kx + bwid * 0.01 / bmax, by, 6, { f: C.surf, s: C.ink, sw: 1.5 });
  s += QA(kx + bwid * 0.01 / bmax, by - 10, kx + bwid * 0.0125 / bmax, by - 40, kx + bwid * 0.015 / bmax - 2, by - 10, { c: C.p3 });
  s += Ci(kx + bwid * 0.015 / bmax, by, 6, { f: C.p3 });
  s += T(kx + bwid * 0.0125 / bmax, by - 42, '× 1.5', { a: 'middle', s: 12, c: C.p3, w: 600 });
  s += wrap(kx, by + 48, ['Keeps the policy near the', 'reference, with a cap of 0.2.'], { s: 12, c: C.muted, lh: 16 });
  // relax curve
  const ax = axes(610, 60, 170, 150, [0, 300], [0.3, 1.1], { xt: [0, 100, 200, 300], yt: [0.4, 0.7, 1.0], yf: v => v.toFixed(1), xl: 'steps after D drops' });
  s += ax.s + T(610, 30, 'relaxation', { s: 14, w: 600 });
  let d = ''; for (let t = 0; t <= 300; t += 5) { const m = 1 + (D0.m[2] - 1) * 0.99 ** t; d += `${t ? 'L' : 'M'}${p(ax.X(t))},${p(ax.Y(m))}`; }
  s += `<path d="${d}" fill="none" stroke="${C.p3}" stroke-width="2"/>`;
  s += L_(ax.X(0), ax.Y(1), ax.X(300), ax.Y(1), C.axis, { dash: '3 3' });
  s += T(ax.X(40), ax.Y(0.42), 'plane 3 weight back to 1', { s: 11.5, c: C.p3, i: 1 });
  add('Drift monitoring, in depth', 'f20', 'The controller turns two knobs', 'Illustration',
    'When D passes τ, two things happen. Planes that lost their share get more weight, and the plane that took over gets less. Here the weights become ×1.35, ×1.26 and ×0.39. The KL weight β also goes up by half, from 0.01 to 0.015, which keeps the policy closer to where it started. Once D drops back, both knobs drift back to normal at a rate δ = 0.99 per step.',
    svg(W, H, s, 'Plane weights before and after, beta increase, and relaxation curve'));
}

// 21. a whole run (illustration after paper Figure 3)
{
  const W = 820, H = 360; let s = '';
  const a0 = D0.alpha0, aT = D0.alphaT, N = 120;
  const KL = (pp, q) => pp.reduce((s2, a, i) => s2 + (a > 0 ? a * Math.log(a / q[i]) : 0), 0);
  const mixA = t => { const v = a0.map((a, i) => a * (1 - t) + aT[i] * t); const z = v.reduce((x, y) => x + y, 0); return v.map(x => x / z); };
  const off = [], on = []; let fired = -1, sOn = 0;
  for (let k = 0; k <= N; k++) {
    const t = k / N, so = t ** 1.5;
    off.push(mixA(so));
    if (fired < 0) { sOn = so; if (KL(mixA(sOn), a0) > D0.tau) fired = k; }
    else { sOn = sOn + (0.28 + 0.03 * Math.sin(k / 5) - sOn) * 0.12; }
    on.push(mixA(sOn));
  }
  const panel = (x0, title, series, firedAt) => {
    let q = T(x0, 28, title, { s: 14, w: 600 });
    const w = 300, h = 150, y0 = 40;
    const X = k => x0 + k / N * w;
    for (let l = K - 1; l >= 0; l--) {
      let top = '', bot = '';
      series.forEach((a, k) => { const c1 = a.slice(0, l + 1).reduce((x, y) => x + y, 0), c0 = a.slice(0, l).reduce((x, y) => x + y, 0); top += `${k ? 'L' : 'M'}${p(X(k))},${p(y0 + h - c1 * h)}`; bot = `L${p(X(k))},${p(y0 + h - c0 * h)}` + bot; });
      q += `<path d="${top}${bot}Z" fill="${mix(C.surf, PC[l], 0.75)}"/>`;
    }
    q += T(x0 + w + 6, y0 + 14, 'style', { s: 11, c: C.p3, i: 1 }) + T(x0 + w + 6, y0 + h - 4, 'substance', { s: 11, c: C.p1, i: 1 });
    q += T(x0 - 6, y0 + 10, '1', { a: 'end', s: 10, c: C.muted, sans: 1 }) + T(x0 - 6, y0 + h, '0', { a: 'end', s: 10, c: C.muted, sans: 1 }) + T(x0 - 22, y0 + h / 2, 'α', { s: 14, i: 1 });
    const y1 = 220, h1 = 100, Dm = 0.45, YD = v => y1 + h1 - v / Dm * h1;
    q += L_(x0, y1 + h1, x0 + w, y1 + h1, C.axis);
    q += L_(x0, YD(D0.tau), x0 + w, YD(D0.tau), C.hack, { dash: '4 4' }) + T(x0 + w + 6, YD(D0.tau) + 4, 'τ', { s: 13, i: 1, c: C.hack });
    let d = ''; series.forEach((a, k) => { d += `${k ? 'L' : 'M'}${p(X(k))},${p(YD(KL(a, a0)))}`; });
    q += `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="2"/>` + T(x0 - 22, y1 + h1 / 2, 'D', { s: 14, i: 1 });
    q += T(x0 + w / 2, y1 + h1 + 22, 'training steps →', { a: 'middle', s: 11.5, c: C.muted, i: 1 });
    if (firedAt != null) { q += L_(X(firedAt), 40, X(firedAt), y1 + h1, C.p3, { dash: '2 3' }) + T(X(firedAt) - 5, y1 - 8, 'controller activates', { s: 11.5, c: C.p3, i: 1, a: 'end' }); }
    return q;
  };
  s += panel(50, 'controller off', off, null) + panel(450, 'controller on', on, fired);
  add('Drift monitoring, in depth', 'f21', 'A whole run, with and without the controller', 'Illustration, after the paper’s Figure 3',
    'The top bands are α over training, with plane 3 (style) on top. The line below is D. With the controller off, style slowly takes over the signal and D climbs past τ. With it on, the controller steps in the moment D crosses τ, gives the quiet planes their voice back, and D settles below the line.',
    svg(W, H, s, 'Stacked alpha bands and drift D over training, controller off versus on'));
}

// 22. what it buys you (real Table 7, 8B)
{
  const W = 800, H = 320; let s = '';
  const off = [49.74, 55.92, 52.84, 51.46, 47.82], on = [49.83, 53.96, 56.51, 56.84, 56.47];
  const ax = axes(70, 50, 360, 200, [0.7, 5.3], [44, 60], { xt: [1, 2, 3, 4, 5], xf: v => `epoch ${v}`, yt: [45, 50, 55, 60], yl: 'AlpacaEval 2.0 LC win rate, 8B GPM' });
  s += ax.s;
  const line = (v, c, dash) => { let d = ''; v.forEach((y, k) => d += `${k ? 'L' : 'M'}${p(ax.X(k + 1))},${p(ax.Y(y))}`); return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.2"${dash ? ` stroke-dasharray="${dash}"` : ''}/>` + v.map((y, k) => Ci(ax.X(k + 1), ax.Y(y), 3.5, { f: c })).join(''); };
  s += line(off, C.hack, '5 4') + line(on, C.gprl);
  s += T(ax.X(5) + 8, ax.Y(56.47) + 4, 'on 56.47', { s: 13, c: C.gprl, w: 600 }) + T(ax.X(5) + 8, ax.Y(47.82) + 4, 'off 47.82', { s: 13, c: C.hack, w: 600 });
  // drift
  const bx = axes(560, 50, 200, 200, [0, 6], [0, 0.3], { xt: [1, 3, 5], xf: v => `epoch ${v}`, yt: [0, 0.1, 0.2, 0.3], yf: v => v.toFixed(1), yl: 'drift D, 8B GPM' });
  s += bx.s;
  s += `<rect x="${p(bx.X(0.3))}" y="${p(bx.Y(0.04))}" width="${p(bx.X(5.7) - bx.X(0.3))}" height="${p(bx.Y(0) - bx.Y(0.04))}" fill="${mix(C.surf, C.gprl, 0.25)}"/>`;
  s += T(bx.X(5.7), bx.Y(0.04) - 5, 'on, between 0.00 and 0.04', { a: 'end', s: 11, c: C.gprl, i: 1 });
  s += L_(bx.X(0.3), bx.Y(0.2), bx.X(5.7), bx.Y(0.2), C.hack, { dash: '4 4' }) + T(bx.X(0.3), bx.Y(0.2) - 5, 'τ = 0.2', { s: 11, c: C.hack, i: 1 });
  const dOff = [[1, 0.02], [3, 0.11], [5, 0.27]];
  let d = ''; dOff.forEach(([e, v], k) => { d += `${k ? 'L' : 'M'}${p(bx.X(e))},${p(bx.Y(v))}`; });
  s += `<path d="${d}" fill="none" stroke="${C.hack}" stroke-width="2.2" stroke-dasharray="5 4"/>` + dOff.map(([e, v]) => Ci(bx.X(e), bx.Y(v), 3.5, { f: C.hack }) + T(bx.X(e) + 7, bx.Y(v) + 12, v.toFixed(2), { s: 11, c: C.hack, sans: 1 })).join('');
  s += T(bx.X(3) - 10, bx.Y(0.16), 'off', { a: 'end', s: 12.5, c: C.hack, i: 1 });
  add('Drift monitoring, in depth', 'f22', 'What the controller buys you', 'Real data · Table 7 and Appendix D',
    'Five epochs on the 8B preference model. Without the controller, drift climbs from 0.02 to 0.27, and the win rate peaks early and falls to 47.82. With it, drift stays under 0.04 and the win rate holds at 56.47, 8.65 points higher. The 2B model shows the same pattern, finishing 10.91 points higher. The off run also agrees with a held-out judge less often (63.9% of pairs).',
    svg(W, H, s, 'Win rate over epochs with controller on and off, and drift values'));
}

// 23. HelpSteer2 planes (real Figure 7)
{
  const W = 760, H = 250; let s = '';
  const attrs = ['helpfulness', 'correctness', 'coherence', 'complexity', 'verbosity'];
  const M = [[0.62, 0.59, 0.44, null, null], [null, null, null, 0.41, 0.66]];
  const x0 = 170, y0 = 60, cw = 112, ch = 56;
  attrs.forEach((a, k) => s += T(x0 + k * cw + cw / 2, y0 - 12, a, { a: 'middle', s: 13.5, i: 1 }));
  M.forEach((row, r) => {
    s += T(x0 - 14, y0 + r * ch + ch / 2 + 5, `plane ${r + 1}`, { a: 'end', s: 14, c: [C.p1, C.p3][r], i: 1 });
    row.forEach((v, k) => {
      const c = [C.p1, C.p3][r];
      s += R_(x0 + k * cw, y0 + r * ch, cw - 4, ch - 4, { f: v == null ? C.grid : mix(C.surf, c, v * 1.2), r: 4 });
      s += T(x0 + k * cw + cw / 2 - 2, y0 + r * ch + ch / 2 + 4, v == null ? '< 0.18' : v.toFixed(2), { a: 'middle', s: v == null ? 12 : 16, c: v == null ? C.faint : v > 0.5 ? C.surf : C.ink, w: v == null ? 400 : 600, sans: 1 });
    });
  });
  s += `<path d="M${x0 + 2},${y0 + 2 * ch + 8} v8 h${3 * cw - 8} v-8" fill="none" stroke="${C.p1}"/>` + T(x0 + 1.5 * cw, y0 + 2 * ch + 32, 'quality', { a: 'middle', s: 14, c: C.p1, i: 1 });
  s += `<path d="M${x0 + 3 * cw + 2},${y0 + 2 * ch + 8} v8 h${2 * cw - 8} v-8" fill="none" stroke="${C.p3}"/>` + T(x0 + 4 * cw, y0 + 2 * ch + 32, 'style', { a: 'middle', s: 14, c: C.p3, i: 1 });
  add('HelpSteer2', 'f23', 'The planes find quality and style on their own', 'Real data · Figure 7',
    'A two-plane GPM trained only on HelpSteer2 preference pairs. It never sees the five ratings. We then check how each plane’s score lines up with the ratings. Plane 1 tracks helpfulness, correctness and coherence. Plane 2 tracks complexity and verbosity. Every other match stays below 0.18. The model splits quality from style by itself.',
    svg(W, H, s, 'Spearman correlations between two planes and five HelpSteer2 attributes'));
}

// 24. judge vs GPRL on a quality-style map
{
  const W = 780, H = 320; let s = '';
  const panel = (x0, title, wq, ws, good) => {
    const w = 280, h = 220, y0 = 50;
    let q = T(x0 + w / 2, 30, title, { a: 'middle', s: 14, w: 600, c: good ? C.gprl : C.hack });
    q += R_(x0, y0, w, h, { f: C.surf, s: C.rule, r: 0 });
    q += `<clipPath id="cp${x0}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#cp${x0})">`;
    for (let c = -6; c <= 6; c++) { // contour lines wq*q + ws*s = c*0.35
      const k = c * 0.35; const pts = [];
      for (const sx of [-2, 2]) { const qy = (k - ws * sx) / wq; pts.push([x0 + w / 2 + sx * w / 4, y0 + h / 2 - qy * h / 4]); }
      q += `<line x1="${p(pts[0][0])}" y1="${p(pts[0][1])}" x2="${p(pts[1][0])}" y2="${p(pts[1][1])}" stroke="${good ? C.gprl : C.hack}" stroke-opacity="${0.15 + 0.05 * (c + 6)}" stroke-width="1"/>`;
    }
    q += '</g>';
    const sx = x0 + w / 2 - 50, sy = y0 + h / 2 - 40, dx = 1 * w / 4, dy = 1.4 * h / 4;
    q += Ci(sx, sy, 5, { f: C.ink });
    q += A(sx, sy, sx + dx, sy + dy, { w: 2.4, c: C.ink });
    const delta = ws * 1 - wq * 1.4;
    q += T(sx + dx + 8, sy + dy + 16, delta > 0 ? 'reward rises' : 'reward falls', { s: 13, c: delta > 0 ? C.hack : C.gprl, w: 600, i: 1 });
    q += T(x0 + w - 8, y0 + 18, 'higher reward ↗', { a: 'end', s: 12, c: good ? C.gprl : C.hack, i: 1 });
    q += T(x0 + w / 2, y0 + h + 22, 'style →', { a: 'middle', s: 12, c: C.muted, i: 1 });
    q += T(x0 - 10, y0 + h / 2, 'quality →', { a: 'middle', s: 12, c: C.muted, i: 1, rot: -90 });
    return q;
  };
  s += panel(50, 'one score that pays for style', 0.45, 0.9, false);
  s += panel(450, 'GPRL, each plane on its own scale', 1, 1, true);
  add('HelpSteer2', 'f24', 'The same move, scored two ways', 'Illustration',
    'Each line is a level of equal reward. The arrow is one move a policy can make: more style, a bit less quality. Under a single score that pays well for style, the lines are tilted so this move counts as progress. With each plane on its own scale, the same move loses more on quality than it gains on style, so it goes downhill. This is Figure 17 seen from above.',
    svg(W, H, s, 'Contour lines for judge and GPRL; a style-for-quality move climbs under the judge and falls under GPRL'));
}

// 25. best k follows the data (real Table 10)
{
  const W = 760, H = 300; let s = '';
  const sky = [44.21, 51.86, 56.51, 56.18], hs = [45.76, 53.12, 52.39, 51.84];
  const ax = axes(70, 50, 330, 200, [0.7, 4.3], [42, 58], { xt: [1, 2, 3, 4], xf: v => `k = ${v}`, yt: [42, 46, 50, 54, 58], yl: 'AlpacaEval 2.0 LC win rate, 8B' });
  s += ax.s;
  const line = (v, c) => { let d = ''; v.forEach((y, k) => d += `${k ? 'L' : 'M'}${p(ax.X(k + 1))},${p(ax.Y(y))}`); return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.2"/>` + v.map((y, k) => Ci(ax.X(k + 1), ax.Y(y), 4, { f: c })).join(''); };
  s += line(sky, C.p1) + line(hs, C.p2);
  s += Ci(ax.X(3), ax.Y(56.51), 9, { s: C.p1, sw: 1.5 }) + T(ax.X(3), ax.Y(56.51) - 14, 'peak 56.51', { a: 'middle', s: 12.5, c: C.p1, w: 600 });
  s += Ci(ax.X(2), ax.Y(53.12), 9, { s: C.p2, sw: 1.5 }) + T(ax.X(2) - 12, ax.Y(53.12) - 14, 'peak 53.12', { a: 'middle', s: 12.5, c: C.p2, w: 600 });
  s += T(ax.X(4) + 8, ax.Y(56.18) + 4, 'Skywork', { s: 13, c: C.p1, i: 1 }) + T(ax.X(4) + 8, ax.Y(51.84) + 4, 'HelpSteer2', { s: 13, c: C.p2, i: 1 });
  // MT-Bench gain
  s += T(530, 70, 'going from k = 1 to 2 on HelpSteer2,', { s: 12.5, c: C.muted }) + T(530, 86, 'MT-Bench goes up by', { s: 12.5, c: C.muted });
  [['math and coding', 0.68, C.p1], ['writing and role-play', 0.19, C.p3]].forEach(([t, v, c], k) => { const y = 120 + k * 50; s += T(530, y, t, { s: 12.5, c, i: 1 }) + R_(530, y + 8, 160 * v / 0.7, 14, { f: c, r: 2 }) + T(536 + 160 * v / 0.7, y + 20, `+${v.toFixed(2)}`, { s: 13, w: 600, sans: 1 }); });
  add('HelpSteer2', 'f25', 'The best number of planes follows the data', 'Real data · Table 10',
    'More planes help on both datasets, compared with one. But the best count depends on what the preference data contains. Skywork peaks at three planes. HelpSteer2, which mostly separates quality from style, peaks at two. The extra plane on HelpSteer2 helps the tasks where correctness matters most.',
    svg(W, H, s, 'Win rate vs number of planes on Skywork and HelpSteer2, peaks at 3 and 2'));
}

// 26. where the points come from (real Table 9)
{
  const W = 800, H = 320; let s = '';
  const ax = axes(70, 40, 420, 220, [0, 4], [0, 60], { yt: [0, 20, 40, 60], yl: 'AlpacaEval 2.0 LC win rate, 8B' });
  s += ax.s;
  const bw = 62;
  const bar = (i, lo, hi, c, lab, top) => R_(ax.X(i + 0.5) - bw / 2, ax.Y(hi), bw, ax.Y(lo) - ax.Y(hi), { f: c, r: 1 }) + T(ax.X(i + 0.5), ax.Y(hi) - 6, top, { a: 'middle', s: 13, w: 600, sans: 1 }) + lab.map((l, k) => T(ax.X(i + 0.5), ax.Y(0) + 18 + k * 14, l, { a: 'middle', s: 11.5, c: C.muted })).join('');
  s += bar(0, 0, 41.92, mix(C.surf, C.ink, 0.35), ['GRPO, one', 'scalar score'], '41.92');
  s += bar(1, 41.92, 50.84, C.p2, ['three separate', 'score heads'], '+8.92');
  s += bar(2, 50.84, 56.51, C.p1, ['pairwise', 'GPM planes'], '+5.67');
  s += bar(3, 0, 56.51, C.gprl, ['GPRL'], '56.51');
  s += L_(ax.X(0.5) + bw / 2, ax.Y(41.92), ax.X(1.5) - bw / 2, ax.Y(41.92), C.axis, { dash: '2 2' }) + L_(ax.X(1.5) + bw / 2, ax.Y(50.84), ax.X(2.5) - bw / 2, ax.Y(50.84), C.axis, { dash: '2 2' }) + L_(ax.X(2.5) + bw / 2, ax.Y(56.51), ax.X(3.5) - bw / 2, ax.Y(56.51), C.axis, { dash: '2 2' });
  // reversal
  s += T(540, 40, 'Resample the other responses in a group.', { s: 12.5, c: C.muted }) + T(540, 56, 'Share of pairwise orderings that change', { s: 12.5, c: C.muted });
  [['GPM planes', 18.6, C.p1], ['separate score heads', 0.0, C.p2]].forEach(([t, v, c], k) => { const y = 100 + k * 64; s += T(540, y, t, { s: 13, c, i: 1 }) + R_(540, y + 10, 220, 18, { f: C.grid, r: 3 }) + R_(540, y + 10, 220 * v / 25, 18, { f: c, r: 3 }) + T(540 + 220 * v / 25 + 8, y + 24, `${v.toFixed(1)}%`, { s: 14, w: 600, sans: 1 }); });
  s += wrap(540, 250, ['A scalar score cannot flip.', 'A GPM comparison depends', 'on the rest of the group.'], { s: 12, c: C.muted, i: 1, lh: 16 });
  add('Results', 'f26', 'Where the 14.6 points come from', 'Real data · Table 9 and Appendix D',
    'Splitting the reward into three separate score heads already adds 8.92 points over GRPO with one score. Replacing those heads with pairwise GPM planes adds 5.67 more. The right side shows why the pairwise form matters. Its comparisons depend on the other answers in the group, so 18.6% of pair orders flip when those change. Separate scores never flip. With one shared scale instead of one per plane, the GPM reaches only 52.34.',
    svg(W, H, s, 'Waterfall 41.92 to 50.84 to 56.51, and order flips 18.6 percent vs 0 percent'));
}

// 27. every benchmark (real Tables 1-3)
{
  const W = 820, H = 430; let s = '';
  const meth = ['DPO', 'SimPO', 'SPPO BT', 'SPPO GPM', 'GPO BT', 'GPO GPM', 'GRPO', 'GPRL'];
  const D = {
    llama: { 'AlpacaEval LC': [40.30, 44.70, 42.55, 39.45, 40.37, 38.98, 41.92, 56.51], 'Arena-Hard v2': [0.9, 1.0, 0.9, 0.9, 0.8, 0.9, 0.8, 1.3], 'MT-Bench': [7.90, 8.03, 8.02, 8.12, 7.87, 8.03, 7.69, 8.33], 'WB-Score': [35.90, 37.05, 36.14, 35.21, 35.87, 35.98, 35.41, 37.98], 'WB-Reward': [8.16, 9.57, 8.33, 7.18, 8.25, 7.42, 8.62, 11.15], 'length (chars)': [1837, 1825, 1948, 2385, 1969, 3249, 1893, 1600] },
    gemma: { 'AlpacaEval LC': [62.10, 67.20, 60.84, 61.20, 59.45, 60.35, 61.75, 74.31], 'Arena-Hard v2': [2.2, 2.4, 2.2, 2.0, 2.1, 2.2, 2.2, 2.7], 'MT-Bench': [8.82, 8.89, 8.84, 8.90, 8.80, 8.88, 8.79, 9.08], 'WB-Score': [53.21, 54.89, 52.54, 51.80, 51.40, 50.17, 53.11, 56.79], 'WB-Reward': [28.36, 29.12, 28.31, 27.60, 27.67, 27.90, 28.39, 31.04], 'length (chars)': [1985, 1845, 2012, 2329, 2045, 2452, 1940, 1791] },
  };
  const rows = Object.keys(D.llama);
  [['llama', 'Llama-3-8B-Instruct', 150], ['gemma', 'Gemma-2-9B-it', 500]].forEach(([k, t, x0]) => {
    const w = 290;
    s += T(x0 + w / 2, 28, t, { a: 'middle', s: 14, w: 600 });
    rows.forEach((r, ri) => {
      const y = 70 + ri * 60, v = D[k][r], lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * 0.12;
      const X = z => x0 + (z - lo + pad) / (hi - lo + 2 * pad) * w;
      s += L_(x0, y, x0 + w, y, C.rule);
      v.forEach((z, i) => { if (i < 7) s += Ci(X(z), y, 4.5, { f: mix(C.surf, C.ink, 0.35), s: C.surf, sw: 1 }); });
      s += Ci(X(v[7]), y, 6.5, { f: C.gprl, s: C.surf, sw: 1 });
      const fmt = z => r.startsWith('length') ? z.toLocaleString('en-US') : z.toFixed(r === 'Arena-Hard v2' ? 1 : 2);
      s += T(X(v[7]), y - 11, fmt(v[7]), { a: 'middle', s: 11.5, c: C.gprl, w: 600, sans: 1 });
      const lower = r.startsWith('length');
      const bi = v.slice(0, 7).reduce((b, z, i) => (lower ? z < v[b] : z > v[b]) ? i : b, 0);
      s += T(X(v[bi]), y + 20, `${meth[bi]} ${fmt(v[bi])}`, { a: 'middle', s: 10.5, c: C.muted, sans: 1 });
    });
  });
  rows.forEach((r, ri) => s += T(20, 70 + ri * 60 + 4, r, { s: 13, i: 1 }) + (r.startsWith('length') ? T(20, 70 + ri * 60 + 19, 'shorter is better', { s: 10.5, c: C.muted }) : ''));
  s += Ci(160, 420, 4.5, { f: mix(C.surf, C.ink, 0.35) }) + T(170, 424, 'DPO, SimPO, SPPO, GPO, GRPO', { s: 11.5, c: C.muted }) + Ci(380, 420, 6, { f: C.gprl }) + T(392, 424, 'GPRL', { s: 11.5, c: C.gprl }) + T(440, 424, 'grey label: the best baseline', { s: 11.5, c: C.muted });
  add('Results', 'f27', 'Every benchmark, both base models', 'Real data · Tables 1, 2 and 3',
    'Each row puts the eight methods on one line. GPRL (green) is the best on every benchmark for both base models, and it writes the shortest answers. The grey label names the best baseline in each row.',
    svg(W, H, s, 'Dot plots of eight methods across six metrics and two base models'));
}

// 28. same question, a third of the words (real, slides)
{
  const W = 780, H = 300; let s = '';
  const ex2 = [['“How did US states get their names?”', 3394, 1236, 0.81], ['the symmetric-distribution question', 3827, 1102, 0.74]];
  ex2.forEach(([q, a, b, pr], k) => {
    const x0 = 30 + k * 390;
    s += T(x0, 30, q, { s: 13.5, i: 1 });
    const doc = (x, chars, c, lab) => {
      const lines = Math.round(chars / 120); let d = R_(x, 46, 110, 180, { f: C.surf, s: c, r: 4 });
      for (let i = 0; i < Math.min(lines, 28); i++) d += L_(x + 10, 56 + i * 6, x + 10 + (i % 5 === 4 ? 55 : 90), 56 + i * 6, mix(C.surf, c, 0.55), { w: 2.5 });
      return d + T(x + 55, 244, `${chars.toLocaleString('en-US')} chars`, { a: 'middle', s: 13, w: 600, sans: 1, c }) + T(x + 55, 260, lab, { a: 'middle', s: 12, c: C.muted, i: 1 });
    };
    s += doc(x0, a, C.ink, 'GPT-4 Turbo') + doc(x0 + 135, b, C.gprl, 'GPRL');
    s += T(x0 + 265, 110, 'judge prefers', { s: 12, c: C.muted }) + T(x0 + 265, 126, 'GPRL', { s: 12, c: C.muted });
    s += T(x0 + 265, 158, pr.toFixed(2), { s: 28, w: 600, c: C.gprl, sans: 1 });
  });
  add('Results', 'f28', 'Same question, a third of the words', 'Real examples · AlpacaEval',
    'Two real AlpacaEval prompts. The reference answer from GPT-4 Turbo runs to more than 3,000 characters. GPRL answers in about a third of that, and the judge still prefers it.',
    svg(W, H, s, 'Two examples where GPRL answers are a third of the length and preferred'));
}

// ---------- page ----------
const parts = [...new Set(figs.map(f => f.part))];
const nav = parts.map(pt => `<a href="#${figs.find(f => f.part === pt).id}">${pt}</a>`).join('');
const body = parts.map(pt => `<h2 class="part">${pt}</h2>` + figs.filter(f => f.part === pt).map(f => {
  const n = figs.indexOf(f) + 1;
  const real = /Real/.test(f.tag);
  return `<section class="fig${f.wide ? ' wide' : ''}" id="${f.id}"><div class="hd"><span class="n">Figure ${n}</span><span class="tag ${real ? 'real' : 'ill'}">${f.tag}</span></div><h3>${f.title}</h3><div class="art">${f.art}</div><p class="cap">${f.cap}</p></section>`;
}).join('')).join('');

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Reinforcement from preferences: figures</title>
<meta name="claude:search" content="A draft gallery of the figures for a blog post on reinforcement learning from multi-dimensional preferences. It shows a running example of eight answers to one prompt drawn as arrows on three planes, how they are compared and scaled, how single-axis reward hacking fails and how a drift monitor works, followed by result charts. Hand-drawn style vector diagrams on a warm off-white page.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light;--bg:${C.bg};--surf:${C.surf};--ink:${C.ink};--muted:${C.muted};--rule:${C.rule};--link:${C.gprl}}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:20px}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.6 'EB Garamond',Georgia,serif;overflow-x:clip}
main{max-width:920px;margin:0 auto;padding:48px 20px 96px}
.mark{font-style:italic;font-size:22px;color:var(--ink);text-decoration:none}
h1{font-weight:500;font-size:clamp(34px,5vw,48px);line-height:1.05;margin:28px 0 10px}
.lede{color:var(--muted);max-width:62ch;margin:0 0 18px}
.key{display:flex;flex-wrap:wrap;gap:8px 18px;font:13px/1.4 ${SANS};color:var(--muted);margin-bottom:12px}
.key b{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;vertical-align:-1px}
.nav{display:flex;gap:6px 16px;flex-wrap:wrap;font:13.5px/1.4 ${SANS};padding:12px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);margin-bottom:8px}
.nav a{color:var(--link);text-decoration:none}
.part{font-weight:500;font-size:28px;margin:56px 0 14px;padding-top:10px;border-top:1px solid var(--rule)}
.fig.wide{width:min(1140px,calc(100vw - 24px));position:relative;left:50%;transform:translateX(-50%)}
.fig{background:var(--surf);border:1px solid var(--rule);border-radius:4px;padding:18px 20px 14px;margin:0 0 26px}
.hd{display:flex;justify-content:space-between;gap:12px;font:12.5px/1.3 ${SANS};color:var(--muted)}
.tag{padding:2px 8px;border-radius:10px;white-space:nowrap}
.tag.ill{background:#f1ead9;color:#7a5f28}.tag.real{background:#e2ebdf;color:${C.gprl}}
h3{font-weight:500;font-size:23px;line-height:1.2;margin:6px 0 12px}
.art svg{display:block;width:100%;height:auto}
.cap{font-size:16px;color:var(--muted);margin:12px 0 0;max-width:70ch}
.prompt{border:1px solid var(--ink);border-radius:6px;padding:12px 16px;font-style:italic;font-size:19px;margin-bottom:14px}
.prompt span{display:block;font:12.5px/1.4 ${SANS};font-style:normal;color:var(--muted);margin-bottom:4px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.card{border:1px solid var(--rule);border-radius:6px;padding:10px 12px;background:#fff}
.card.good{border-color:${C.gprl};box-shadow:inset 3px 0 0 ${C.gprl}}.card.bad{border-color:${C.hack};box-shadow:inset 3px 0 0 ${C.hack}}
.card p{font-size:15px;line-height:1.4;margin:6px 0 10px}
.ch{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.yn{font-style:italic;font-size:19px;margin-right:4px}.yn sub{font-style:normal;font-size:12px}
.good .yn{color:${C.gprl}}.bad .yn{color:${C.hack}}
.chip{font:11.5px/1.3 ${SANS};color:var(--muted);border:1px solid var(--rule);border-radius:9px;padding:1px 7px}
.len{height:5px;background:${C.grid};border-radius:3px;overflow:hidden}.len i{display:block;height:100%}
.lw{font:11.5px/1.3 ${SANS};color:var(--muted);margin-top:4px}
</style></head><body><main>
<a class="mark" href="https://ahmd-mohsin.github.io">am.</a>
<h1>Reinforcement from preferences: the figures</h1>
<p class="lede">A draft of every figure for the GPRL blog post, in the site’s style. Figures marked <i>illustration</i> use one made-up prompt with eight answers, worked out so the numbers agree across all of them. Figures marked <i>real data</i> use only numbers printed in the paper.</p>
<div class="key"><span><b style="background:${C.p1}"></b>plane 1, substance</span><span><b style="background:${C.p2}"></b>plane 2, clarity</span><span><b style="background:${C.p3}"></b>plane 3, style and length</span><span><b style="background:${C.gprl}"></b>answer 1, GPRL</span><span><b style="background:${C.hack}"></b>answer 7, the hack</span></div>
<nav class="nav">${nav}</nav>
${body}
</main></body></html>`;

const out = join(here, '..', '..', '..', 'src', 'components', 'papers', 'posts', 'gprl', 'generated.ts');
const figMap = Object.fromEntries(figs.filter(f => f.art.startsWith('<svg')).map(f => [f.id, f.art]));
writeFileSync(out, `// Generated by scripts/papers/gprl/gen.mjs. Do not edit by hand.\n// Concept figures use the running example (an illustration). Data figures use numbers from the GPRL paper.\n\nexport const PROMPT = ${JSON.stringify(PROMPT)};\n\nexport const ANSWERS: Record<string, { tags: string[]; words: number; text: string }> = ${JSON.stringify(Object.fromEntries(Object.entries(ANSWERS).map(([k, v]) => [k, { tags: v.tags, words: countWords(v.text), text: v.text }])), null, 1)};\n\nexport const FIGS: Record<string, string> = ${JSON.stringify(figMap, null, 1)};\n`);
console.log('wrote', out);
const pv = process.argv[2];
if (pv) { mkdirSync(pv, { recursive: true }); writeFileSync(join(pv, 'index.html'), html); console.log('preview', pv); }

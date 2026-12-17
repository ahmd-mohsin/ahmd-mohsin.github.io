// Cover images for the GPRL post. Writes one HTML page per cover into the folder given as argv[2].
// Render each page to PNG with headless Chrome (see render-png.sh).
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const ex = JSON.parse(readFileSync(join(here, 'example.json'), 'utf8'));

let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const p = x => (+x).toFixed(1);
const rad = d => (d * Math.PI) / 180;
const FONT = `<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" rel="stylesheet">`;
const page = (w, h, svg) => `<!DOCTYPE html><html><head><meta charset="utf-8">${FONT}<style>html,body{margin:0;padding:0;background:#000}svg{display:block}</style></head><body>${svg}</body></html>`;
const head = (x, y, ang, c, h = 9) => {
  const ca = Math.cos(ang), sa = Math.sin(ang), bx = x - h * ca, by = y - h * sa, nx = x - h * 0.6 * ca, ny = y - h * 0.6 * sa, px = -sa * h * 0.4, py = ca * h * 0.4;
  return `<path d="M${p(x)},${p(y)}L${p(bx + px)},${p(by + py)}L${p(nx)},${p(ny)}L${p(bx - px)},${p(by - py)}Z" fill="${c}"/>`;
};
const arrow = (x1, y1, x2, y2, c, w = 1.4, h = 9, op = 1) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return `<g opacity="${op}"><line x1="${p(x1)}" y1="${p(y1)}" x2="${p(x2 - h * 0.6 * Math.cos(a))}" y2="${p(y2 - h * 0.6 * Math.sin(a))}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>${head(x2, y2, a, c, h)}</g>`;
};
const SUB = (b, s, after = '') => `<tspan font-style="italic">${b}</tspan><tspan font-size="0.62em" dy="0.3em" font-style="italic">${s}</tspan><tspan dy="-0.3em">${after || '\u200a'}</tspan>`;

// ---------- A. the scoring rule on a night sky ----------
{
  const W = 1500, H = 600; seed = 11;
  let s = `<defs><radialGradient id="bg" cx="50%" cy="48%" r="75%"><stop offset="0" stop-color="#141d18"/><stop offset="0.6" stop-color="#0b110e"/><stop offset="1" stop-color="#050806"/></radialGradient>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>`;
  const tints = ['#ffffff', '#ffffff', '#ffffff', '#f3e9d2', '#cfe0d5', '#e7c99a', '#d9c3d6'];
  for (let i = 0; i < 1100; i++) {
    const x = rnd() * W, y = rnd() * H, r = rnd() ** 3 * 1.7 + 0.25, o = 0.25 + rnd() * 0.75;
    s += `<circle cx="${p(x)}" cy="${p(y)}" r="${r.toFixed(2)}" fill="${tints[Math.floor(rnd() * tints.length)]}" opacity="${o.toFixed(2)}"/>`;
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = rnd() * H, c = tints[3 + Math.floor(rnd() * 4)];
    s += `<circle cx="${p(x)}" cy="${p(y)}" r="${(1.6 + rnd() * 1.8).toFixed(2)}" fill="${c}" filter="url(#glow)" opacity="0.9"/><circle cx="${p(x)}" cy="${p(y)}" r="1.1" fill="#fff"/>`;
  }
  // faint planes with the eight vectors of the running example
  const cols = ['#7fb3a4', '#b48fb1', '#d8b36a'];
  [[175, 300, 135, 0], [1325, 300, 135, 2]].forEach(([cx, cy, R, l]) => {
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${cols[l]}" stroke-opacity="0.22" stroke-dasharray="1.5 6" stroke-linecap="round"/>`;
    Object.values(ex.answers).forEach(a => {
      const x = cx + R * a.rho[l] * Math.cos(rad(a.phi[l])), y = cy - R * a.rho[l] * Math.sin(rad(a.phi[l]));
      s += arrow(cx, cy, x, y, cols[l], 1.2, 8, 0.32);
    });
  });
  const it = (t, dx = 0) => `<tspan font-style="italic"${dx ? ` dx="${dx}"` : ''}>${t}</tspan>`;
  const sb = t => `<tspan font-size="0.62em" font-style="italic" dy="16">${t}</tspan>`;
  const up = (t, dx = 0) => `<tspan dy="-16"${dx ? ` dx="${dx}"` : ''}>${t}</tspan>`;
  const eq = it('s') + sb('ℓ') + up('(', 11) + it('y') + sb('i') + up(',', 6) + it('y', 14) + sb('j') + up(')', 5) + `<tspan dx="16" dy="7">=</tspan>` + `<tspan font-style="italic" dx="16" dy="-7">ρ</tspan>` + sb('i') + up('', 0) + it('ρ', 8) + sb('j') + up('sin(', 14) + it('φ') + sb('i') + up('−', 14) + it('φ', 14) + sb('j') + up(')', 4);
  s += `<text x="750" y="322" text-anchor="middle" font-family="'EB Garamond', Georgia, serif" font-size="76" fill="#f4efe2">${eq}</text>`;
  writeFileSync(join(out, 'cover-equation.html'), page(W, H, `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`));
}

// ---------- B. a quilt of preference motifs ----------
{
  const W = 1500, H = 600; seed = 23;
  const C = 13, Rw = 6, tw = W / (C - 1.6), th = H / (Rw - 1.4);
  const pts = [];
  for (let r = 0; r <= Rw; r++) { pts.push([]); for (let c = 0; c <= C; c++) pts[r].push([(c - 0.8) * tw + (rnd() - 0.5) * tw * 0.34, (r - 0.7) * th + (rnd() - 0.5) * th * 0.34]); }
  const fabrics = ['#e9e0c9', '#e3d8bc', '#d8cdb0', '#2f4a43', '#3f6f6a', '#24312c', '#1c2622', '#4a5f55', '#5b4a5c', '#7d5a7a', '#9c7a3e', '#8a9a7f', '#c9b994', '#2b3a35'];
  const light = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) > 140; };
  let s = `<defs>
    <filter id="cloth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="weave"><feTurbulence type="turbulence" baseFrequency="0.02 0.6" numOctaves="1" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.12 0"/></filter>
    <filter id="shade" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="#000" flood-opacity="0.45"/></filter>
  </defs><rect width="${W}" height="${H}" fill="#151c19"/>`;
  const motifs = [
    (c) => { let m = `<circle r="30" fill="none" stroke="${c}" stroke-dasharray="1.4 3.2" stroke-linecap="round"/>`; [[118, .75], [62, .4], [160, .9], [30, .6]].forEach(([a, r]) => m += arrow(0, 0, 30 * r * Math.cos(rad(a)), -30 * r * Math.sin(rad(a)), c, 1.3, 6)); return m; },
    (c) => `<path d="M-24,12 L4,-16 L28,-6 L0,22Z" fill="${c}" fill-opacity="0.12" stroke="${c}" stroke-dasharray="2 2.5"/>` + arrow(-24, 12, 4, -16, c, 1.4, 6) + arrow(-24, 12, 0, 22, c, 1.4, 6),
    (c) => { let m = ''; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) m += `<rect x="${-22 + j * 9}" y="${-22 + i * 9}" width="7.5" height="7.5" fill="${c}" opacity="${(0.15 + ((i * 7 + j * 3) % 5) * 0.17).toFixed(2)}"/>`; return m; },
    (c) => { let d = ''; for (let k = 0; k <= 40; k++) { const t = k / 40; d += `${k ? 'L' : 'M'}${p(-28 + 56 * t)},${p(-18 * Math.sin(t * Math.PI * 2))}`; } return `<line x1="-30" y1="0" x2="30" y2="0" stroke="${c}" opacity="0.5"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.4"/>`; },
    (c) => `<text y="14" text-anchor="middle" font-size="40" fill="${c}" font-family="'EB Garamond', serif">Σ</text>`,
    (c) => `<text y="8" text-anchor="middle" font-size="21" fill="${c}" font-style="italic" font-family="'EB Garamond', serif">ρ sin φ</text>`,
    (c) => `<rect x="-28" y="-6" width="21" height="12" fill="${c}" opacity="0.9"/><rect x="-6" y="-6" width="8" height="12" fill="${c}" opacity="0.5"/><rect x="3" y="-6" width="25" height="12" fill="${c}" opacity="0.7"/><text y="26" text-anchor="middle" font-size="14" fill="${c}" font-style="italic" font-family="'EB Garamond', serif">α</text>`,
    (c) => { const P = [[0, -22], [20, 13], [-20, 13]]; let m = ''; for (let i = 0; i < 3; i++) { const [a, b] = [P[i], P[(i + 1) % 3]]; m += arrow(a[0] + (b[0] - a[0]) * 0.22, a[1] + (b[1] - a[1]) * 0.22, a[0] + (b[0] - a[0]) * 0.78, a[1] + (b[1] - a[1]) * 0.78, c, 1.3, 6); } return m + P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="${c}"/>`).join(''); },
    (c) => { let r = '', q = ''; for (let k = 0; k <= 40; k++) { const t = k / 40; r += `${k ? 'L' : 'M'}${p(-28 + 56 * t)},${p(18 - 38 * t ** 0.8)}`; q += `${k ? 'L' : 'M'}${p(-28 + 56 * t)},${p(18 - 30 * Math.sin(Math.PI * Math.min(t / 0.45, 1) / 2) + (t > 0.45 ? 40 * (t - 0.45) ** 1.2 : 0))}`; } return `<path d="${r}" fill="none" stroke="${c}" stroke-width="1.4"/><path d="${q}" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 2"/>`; },
    (c) => `<text y="7" text-anchor="middle" font-size="22" fill="${c}" font-style="italic" font-family="'EB Garamond', serif">A ≻ B</text>`,
    (c) => `<text y="8" text-anchor="middle" font-size="22" fill="${c}" font-family="'EB Garamond', serif">KL(α‖α₀)</text>`,
    (c) => `<path d="M-10,-26 h-5 v52 h5 M10,-26 h5 v52 h-5" fill="none" stroke="${c}"/>` + [-18, -6, 6, 18].map(y => `<circle cx="0" cy="${y}" r="2.6" fill="${c}"/>`).join(''),
    (c) => `<text y="10" text-anchor="middle" font-size="30" fill="${c}" font-style="italic" font-family="'EB Garamond', serif">π<tspan font-size="0.6em" dy="0.3em">θ</tspan></text>`,
    (c) => { let m = ''; for (let i = 0; i < 4; i++) m += `<rect x="${-24 + i * 13}" y="${-4 - [10, 4, 16, 7][i]}" width="9" height="${[10, 4, 16, 7][i]}" fill="${c}" opacity="0.8"/><rect x="${-24 + i * 13}" y="0" width="9" height="${[0, 8, 0, 5][i]}" fill="${c}" opacity="0.45"/>`; return m + `<line x1="-28" y1="0" x2="28" y2="0" stroke="${c}" opacity="0.6"/>`; },
  ];
  let tiles = '', stitch = '', art = '';
  for (let r = 0; r < Rw; r++) for (let c = 0; c < C; c++) {
    const q = [pts[r][c], pts[r][c + 1], pts[r + 1][c + 1], pts[r + 1][c]];
    const f = fabrics[Math.floor(rnd() * fabrics.length)];
    const hole = rnd() < 0.045;
    const d = `M${q.map(([x, y]) => `${p(x)},${p(y)}`).join('L')}Z`;
    tiles += `<path d="${d}" fill="${hole ? '#07090a' : f}" stroke="#0d1210" stroke-width="2.5"/>`;
    const cx = q.reduce((s2, v) => s2 + v[0], 0) / 4, cy = q.reduce((s2, v) => s2 + v[1], 0) / 4;
    const inner = q.map(([x, y]) => [cx + (x - cx) * 0.84, cy + (y - cy) * 0.84]);
    const thread = light(f) ? '#5b5240' : '#e8dcc0';
    if (!hole) stitch += `<path d="M${inner.map(([x, y]) => `${p(x)},${p(y)}`).join('L')}Z" fill="none" stroke="${thread}" stroke-opacity="0.65" stroke-width="1" stroke-dasharray="3.5 3"/>`;
    if (!hole && rnd() < 0.62) {
      const m = motifs[Math.floor(rnd() * motifs.length)];
      art += `<g transform="translate(${p(cx)},${p(cy)}) rotate(${p((rnd() - 0.5) * 14)}) scale(${(0.9 + rnd() * 0.35).toFixed(2)})" opacity="0.85">${m(thread)}</g>`;
    } else if (!hole) {
      // quilting lines
      const n = 3 + Math.floor(rnd() * 4), ang = rnd() * 180;
      for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * 9, ca = Math.cos(rad(ang)), sa = Math.sin(rad(ang)); art += `<line x1="${p(cx - ca * 34 - sa * off)}" y1="${p(cy - sa * 34 + ca * off)}" x2="${p(cx + ca * 34 - sa * off)}" y2="${p(cy + sa * 34 + ca * off)}" stroke="${thread}" stroke-opacity="0.3" stroke-dasharray="2.5 3"/>`; }
    }
  }
  // a river of thread: reward climbs, quality peaks and falls
  let river = '', river2 = '';
  for (let k = 0; k <= 120; k++) { const t = k / 120, x = -20 + t * (W + 40); const y = 430 - 200 * Math.sin(Math.PI * Math.min(t / 0.5, 1) / 2) + (t > 0.5 ? 260 * (t - 0.5) ** 1.25 : 0); river += `${k ? 'L' : 'M'}${p(x)},${p(y)}`; river2 += `${k ? 'L' : 'M'}${p(x)},${p(y + 9)}`; }
  s += `<g filter="url(#shade)">${tiles}</g><rect width="${W}" height="${H}" filter="url(#weave)"/>`;
  s += `<path d="${river}" fill="none" stroke="#1f3b4f" stroke-width="20" stroke-linecap="round" opacity="0.9"/><path d="${river}" fill="none" stroke="#9cc0c9" stroke-width="1.2" stroke-dasharray="4 3"/><path d="${river2}" fill="none" stroke="#9cc0c9" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.7"/>`;
  s += stitch + art + `<rect width="${W}" height="${H}" filter="url(#cloth)" opacity="0.5"/>`;
  writeFileSync(join(out, 'cover-quilt.html'), page(W, H, `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`));
}

// ---------- C. site theme, for the link preview ----------
{
  const W = 1200, H = 630;
  const cols = ['#3f6f6a', '#7d5a7a', '#b2873a'], names = ['substance', 'clarity', 'style and length'];
  let s = `<rect width="${W}" height="${H}" fill="#f7f5ef"/><rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="#fffdf8" stroke="#dce1d5"/>`;
  s += `<text x="80" y="128" font-family="'EB Garamond', serif" font-size="25" font-style="italic" fill="#657066">am.  Research notes</text>`;
  s += `<text x="80" y="228" font-family="'EB Garamond', serif" font-size="74" fill="#282e29">Reinforcement</text><text x="80" y="306" font-family="'EB Garamond', serif" font-size="74" fill="#282e29">from preferences</text>`;
  s += `<text x="80" y="372" font-family="'EB Garamond', serif" font-size="25" fill="#657066">Why one reward score invites reward hacking,</text><text x="80" y="404" font-family="'EB Garamond', serif" font-size="25" fill="#657066">and what several planes of preference fix.</text>`;
  s += `<text x="80" y="540" font-family="'EB Garamond', serif" font-size="24" fill="#3d644b">GPRL · ICLR 2027</text>`;
  [[0, 760, 205], [2, 1010, 205], [1, 885, 435]].forEach(([l, cx, cy]) => {
    const R = 96;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${cols[l]}" fill-opacity="0.05" stroke="${cols[l]}" stroke-opacity="0.55" stroke-dasharray="1.5 4.5" stroke-linecap="round"/>`;
    s += `<line x1="${cx - R - 8}" y1="${cy}" x2="${cx + R + 8}" y2="${cy}" stroke="#e3e7dd"/><line x1="${cx}" y1="${cy - R - 8}" x2="${cx}" y2="${cy + R + 8}" stroke="#e3e7dd"/>`;
    Object.entries(ex.answers).forEach(([n, a]) => {
      const x = cx + R * a.rho[l] * Math.cos(rad(a.phi[l])), y = cy - R * a.rho[l] * Math.sin(rad(a.phi[l]));
      const c = n === 'y1' ? '#3d644b' : n === 'y7' ? '#b5653d' : '#a3a99f';
      s += arrow(cx, cy, x, y, c, n === 'y1' || n === 'y7' ? 2.4 : 1.3, n === 'y1' || n === 'y7' ? 11 : 8);
    });
    s += `<text x="${cx}" y="${cy + R + 30}" text-anchor="middle" font-family="'EB Garamond', serif" font-size="19" font-style="italic" fill="${cols[l]}">${names[l]}</text>`;
  });
  writeFileSync(join(out, 'og.html'), page(W, H, `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`));
}
console.log('covers written to', out);

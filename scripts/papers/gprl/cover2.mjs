// More cover options for the GPRL post (1500 x 600, the 5:2 shape of an X article header).
// Writes HTML pages into argv[2]. Render them to PNG with headless Chrome at 2x.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const ex = JSON.parse(readFileSync(join(here, 'example.json'), 'utf8'));
const W = 1500, H = 600;
let seed = 5;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const p = x => (+x).toFixed(1);
const rad = d => (d * Math.PI) / 180;
const FONTS = `<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Caveat:wght@500;700&family=IM+Fell+English:ital@0;1&display=swap" rel="stylesheet">`;
const page = svg => `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}<style>html,body{margin:0;padding:0;background:#000}svg{display:block}</style></head><body><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${svg}</svg></body></html>`;
const head = (x, y, ang, c, h = 9) => {
  const ca = Math.cos(ang), sa = Math.sin(ang), bx = x - h * ca, by = y - h * sa, nx = x - h * 0.6 * ca, ny = y - h * 0.6 * sa, px = -sa * h * 0.4, py = ca * h * 0.4;
  return `<path d="M${p(x)},${p(y)}L${p(bx + px)},${p(by + py)}L${p(nx)},${p(ny)}L${p(bx - px)},${p(by - py)}Z" fill="${c}"/>`;
};
const arrow = (x1, y1, x2, y2, c, w = 1.4, h = 9) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return `<line x1="${p(x1)}" y1="${p(y1)}" x2="${p(x2 - h * 0.6 * Math.cos(a))}" y2="${p(y2 - h * 0.6 * Math.sin(a))}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>${head(x2, y2, a, c, h)}`;
};
const tipOf = (a, l, cx, cy, R) => [cx + R * a.rho[l] * Math.cos(rad(a.phi[l])), cy - R * a.rho[l] * Math.sin(rad(a.phi[l]))];
// math typesetting with explicit offsets, base size fs
const mathEq = (parts, fs) => parts.map(([kind, t, dx = 0]) => {
  const d = dx ? ` dx="${dx}"` : '';
  if (kind === 'i') return `<tspan font-style="italic"${d}>${t}</tspan>`;
  if (kind === 's') return `<tspan font-size="${(fs * 0.62).toFixed(1)}" font-style="italic" dy="${(fs * 0.21).toFixed(1)}"${d}>${t}</tspan>`;
  if (kind === 'u') return `<tspan dy="${(-fs * 0.21).toFixed(1)}"${d}>${t}</tspan>`;
  return `<tspan${d}>${t}</tspan>`;
}).join('');
const SIGNED = fs => mathEq([['i', 's'], ['s', 'ℓ'], ['u', '(', fs * 0.14], ['i', 'y'], ['s', 'i'], ['u', ',', fs * 0.08], ['i', 'y', fs * 0.18], ['s', 'j'], ['u', ')', fs * 0.07], ['n', '=', fs * 0.22], ['i', 'ρ', fs * 0.22], ['s', 'i'], ['u', ''], ['i', 'ρ', fs * 0.1], ['s', 'j'], ['u', 'sin(', fs * 0.18], ['i', 'φ'], ['s', 'i'], ['u', '−', fs * 0.18], ['i', 'φ', fs * 0.18], ['s', 'j'], ['u', ')', fs * 0.06]], fs);

// ---------- 1. chalkboard ----------
{
  seed = 31;
  const chalk = '#f2efe6', yel = '#f1e3a0', grn = '#b9e0c3', pink = '#f0b5a6', blue = '#b7d3ea';
  let s = `<defs>
  <linearGradient id="board" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26332e"/><stop offset="1" stop-color="#18221e"/></linearGradient>
  <filter id="smudge" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0045 0.009" numOctaves="3" seed="12"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.45 0 0 0 -0.2"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.5 0 0 0 -0.18"/></filter>
  <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="1" seed="8" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.8 0 0 0 -0.72" result="ga"/><feComposite in="d" in2="ga" operator="in"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="14"/></filter>
  <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="7" stroke="${pink}" stroke-width="1.3"/></pattern>
  </defs><rect width="${W}" height="${H}" fill="url(#board)"/><rect width="${W}" height="${H}" filter="url(#smudge)"/>`;
  // eraser sweeps
  for (let i = 0; i < 6; i++) { const y = 60 + rnd() * 480, x = rnd() * 900; s += `<path d="M${p(x)},${p(y)} q160,${p((rnd() - 0.5) * 60)} 380,${p((rnd() - 0.5) * 40)}" stroke="#fff" stroke-opacity="0.045" stroke-width="${p(40 + rnd() * 40)}" fill="none" stroke-linecap="round" filter="url(#soft)"/>`; }
  let c = '';
  // left plane, style plane with every response
  const cx = 215, cy = 318, R = 150;
  c += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${chalk}" stroke-width="2" stroke-dasharray="5 9" stroke-linecap="round"/>`;
  c += `<line x1="${cx - R - 22}" y1="${cy}" x2="${cx + R + 22}" y2="${cy}" stroke="${chalk}" stroke-width="1.6" opacity="0.7"/><line x1="${cx}" y1="${cy + R + 22}" x2="${cx}" y2="${cy - R - 22}" stroke="${chalk}" stroke-width="1.6" opacity="0.7"/>`;
  Object.entries(ex.answers).forEach(([n, a]) => {
    const [x, y] = tipOf(a, 2, cx, cy, R), col = n === 'y1' ? grn : n === 'y7' ? pink : chalk, hi = n === 'y1' || n === 'y7';
    c += arrow(cx, cy, x, y, col, hi ? 3.2 : 2, hi ? 15 : 11);
    const ux = Math.cos(rad(a.phi[2])), uy = -Math.sin(rad(a.phi[2]));
    if (hi || n === 'y3' || n === 'y2') c += `<text x="${p(x + ux * 20)}" y="${p(y + uy * 20 + 8)}" text-anchor="middle" font-family="Caveat" font-size="26" fill="${col}">y${n.slice(1)}</text>`;
  });
  c += `<text x="${cx}" y="${cy + R + 52}" text-anchor="middle" font-family="Caveat" font-size="30" fill="${yel}">plane 3 · style</text>`;
  // equations
  c += `<text x="760" y="188" text-anchor="middle" font-family="'EB Garamond', serif" font-size="62" fill="${chalk}">${SIGNED(62)}</text>`;
  c += `<path d="M470,214 q290,12 590,-4" stroke="${yel}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  c += `<text x="760" y="296" text-anchor="middle" font-family="'EB Garamond', serif" font-size="46" fill="${chalk}">${mathEq([['i', 'Â'], ['s', 'i'], ['u', ''], ['n', '=', 14], ['n', 'Σ', 14], ['s', 'ℓ'], ['u', ''], ['i', 'w', 10], ['s', 'ℓ'], ['u', '·', 8], ['n', '(', 8], ['i', 'ŝ'], ['s', 'ℓ'], ['u', '(', 4], ['i', 'y'], ['s', 'i'], ['u', ')', 3], ['n', '−', 10], ['i', 'μ', 10], ['s', 'ℓ'], ['u', ')', 4], ['n', '/', 8], ['i', 'σ', 8], ['s', 'ℓ']], 46)}</text>`;
  c += `<text x="1060" y="350" font-family="Caveat" font-size="30" fill="${yel}">one scale per plane</text><path d="M1056,340 q-22,-10 -32,-30" stroke="${yel}" stroke-width="2.2" fill="none"/>` + head(1024, 310, Math.atan2(-30, -10), yel, 12);
  // mini graph, reward vs quality
  const gx = 560, gy = 520, gw = 270, gh = 130;
  c += arrow(gx, gy, gx + gw + 10, gy, chalk, 2, 12) + arrow(gx, gy, gx, gy - gh - 10, chalk, 2, 12);
  let r = '', q = '';
  for (let k = 0; k <= 40; k++) { const t = k / 40; r += `${k ? 'L' : 'M'}${p(gx + t * gw)},${p(gy - 10 - gh * 0.9 * t ** 0.8)}`; q += `${k ? 'L' : 'M'}${p(gx + t * gw)},${p(gy - 10 - gh * (0.72 * Math.sin(Math.PI * Math.min(t / 0.45, 1) / 2) - (t > 0.45 ? 1.2 * (t - 0.45) ** 1.2 : 0)))}`; }
  c += `<path d="${r}" stroke="${pink}" stroke-width="3" fill="none"/><path d="${q}" stroke="${grn}" stroke-width="3" fill="none"/>`;
  c += `<text x="${gx + gw + 18}" y="${gy - gh + 4}" font-family="Caveat" font-size="28" fill="${pink}">reward</text><text x="${gx + gw + 18}" y="${gy - 30}" font-family="Caveat" font-size="28" fill="${grn}">quality</text>`;
  c += `<text x="${gx + gw / 2}" y="${gy + 40}" text-anchor="middle" font-family="Caveat" font-size="26" fill="${chalk}">optimization pressure</text>`;
  // parallelogram
  const px0 = 1150, py0 = 280, a1 = [1250, 160], b1 = [1350, 245];
  c += `<path d="M${px0},${py0} L${a1[0]},${a1[1]} L${a1[0] + b1[0] - px0},${a1[1] + b1[1] - py0} L${b1[0]},${b1[1]}Z" fill="url(#hatch)" stroke="${pink}" stroke-width="1.6" stroke-dasharray="6 6"/>`;
  c += arrow(px0, py0, a1[0], a1[1], grn, 3, 15) + arrow(px0, py0, b1[0], b1[1], chalk, 3, 15);
  c += `<text x="1385" y="300" text-anchor="middle" font-family="Caveat" font-size="30" fill="${pink}">signed area</text>`;
  // cycle
  const T = [[1320, 395], [1400, 520], [1240, 520]], L = ['A', 'B', 'C'];
  for (let i = 0; i < 3; i++) { const [x1, y1] = T[i], [x2, y2] = T[(i + 1) % 3]; const mx = (x1 + x2) / 2 + (((y2 - y1) > 0 ? 1 : -1)) * 0, my = (y1 + y2) / 2; const ox = (mx - 1320) * 0.35, oy = (my - 478) * 0.35; const qx = mx + ox, qy = my + oy; const e = [x2 - (x2 - qx) * 0.22, y2 - (y2 - qy) * 0.22]; c += `<path d="M${p(x1 + (qx - x1) * 0.22)},${p(y1 + (qy - y1) * 0.22)} Q${p(qx)},${p(qy)} ${p(e[0])},${p(e[1])}" stroke="${blue}" stroke-width="2.4" fill="none"/>` + head(e[0], e[1], Math.atan2(e[1] - qy, e[0] - qx), blue, 13); }
  T.forEach(([x, y], i) => { c += `<circle cx="${x}" cy="${y}" r="19" fill="none" stroke="${chalk}" stroke-width="2"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-family="'EB Garamond', serif" font-style="italic" font-size="26" fill="${chalk}">${L[i]}</text>`; });
  c += `<text x="1180" y="470" text-anchor="end" font-family="Caveat" font-size="28" fill="${blue}">no single score</text><text x="1180" y="500" text-anchor="end" font-family="Caveat" font-size="28" fill="${blue}">fits a cycle</text>`;
  s += `<g filter="url(#chalk)">${c}</g><rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.35"/>`;
  s += `<rect y="${H - 16}" width="${W}" height="16" fill="#3b2c20"/><rect y="${H - 18}" width="${W}" height="3" fill="#5a4430"/>`;
  writeFileSync(join(out, 'cover-chalkboard.html'), page(s));
}

// ---------- 2. engraved plate ----------
{
  seed = 17;
  const ink = '#2a2620', sep = '#8a5a2b', g1 = '#3f6450', r7 = '#9c4528', paper = '#efe6cf';
  let s = `<defs>
  <radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#4a3418" stop-opacity="0.38"/></radialGradient>
  <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="6"/><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.16 0"/></filter>
  <filter id="fiber" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.08" numOctaves="2" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.15  0.5 0 0 0 -0.18"/></filter>
  <filter id="inkbleed"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0.9"/></filter>
  <pattern id="hx" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4.2" stroke="${sep}" stroke-width="0.75"/></pattern>
  <pattern id="hx2" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="4.2" stroke="${sep}" stroke-width="0.6"/></pattern>
  </defs><rect width="${W}" height="${H}" fill="${paper}"/><rect width="${W}" height="${H}" filter="url(#fiber)"/><rect width="${W}" height="${H}" filter="url(#paper)"/>`;
  const dial = (cx, cy, R, l, big) => {
    let d = `<circle cx="${cx}" cy="${cy}" r="${R + 24}" fill="none" stroke="${ink}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="${R + 20}" fill="none" stroke="${ink}" stroke-width="0.6"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${ink}" stroke-width="1"/>`;
    for (let deg = 0; deg < 360; deg += big ? 1 : 2) {
      const len = deg % 30 === 0 ? 20 : deg % 10 === 0 ? 13 : deg % 5 === 0 ? 9 : 5, a = rad(deg);
      d += `<line x1="${p(cx + R * Math.cos(a))}" y1="${p(cy - R * Math.sin(a))}" x2="${p(cx + (R + len) * Math.cos(a))}" y2="${p(cy - (R + len) * Math.sin(a))}" stroke="${ink}" stroke-width="${deg % 10 === 0 ? 0.9 : 0.5}"/>`;
      if (deg % 30 === 0 && big && deg !== 270) d += `<text x="${p(cx + (R + 36) * Math.cos(a))}" y="${p(cy - (R + 36) * Math.sin(a) + 4)}" text-anchor="middle" font-family="'IM Fell English', serif" font-size="12" fill="${ink}">${deg}°</text>`;
    }
    [0.33, 0.66].forEach(f => d += `<circle cx="${cx}" cy="${cy}" r="${R * f}" fill="none" stroke="${ink}" stroke-width="0.5" stroke-dasharray="1 3"/>`);
    for (let k = 0; k < 12; k++) { const a = rad(k * 30); d += `<line x1="${cx}" y1="${cy}" x2="${p(cx + R * Math.cos(a))}" y2="${p(cy - R * Math.sin(a))}" stroke="${ink}" stroke-width="${k % 3 === 0 ? 0.7 : 0.35}" stroke-dasharray="${k % 3 === 0 ? '0' : '2 3'}"/>`; }
    // parallelogram between y1 and y7, cross-hatched
    const A = ex.answers.y1, B = ex.answers.y7, [ax, ay] = tipOf(A, l, cx, cy, R), [bx, by] = tipOf(B, l, cx, cy, R);
    const pth = `M${cx},${cy} L${p(ax)},${p(ay)} L${p(ax + bx - cx)},${p(ay + by - cy)} L${p(bx)},${p(by)}Z`;
    d += `<path d="${pth}" fill="url(#hx)"/>${big ? `<path d="${pth}" fill="url(#hx2)" opacity="0.6"/>` : ''}<path d="${pth}" fill="none" stroke="${sep}" stroke-width="0.8"/>`;
    Object.entries(ex.answers).forEach(([n, a]) => {
      const [x, y] = tipOf(a, l, cx, cy, R), col = n === 'y1' ? g1 : n === 'y7' ? r7 : ink, hi = n === 'y1' || n === 'y7';
      d += arrow(cx, cy, x, y, col, hi ? (big ? 2.4 : 1.8) : 0.9, hi ? 11 : 7);
      if (big) { const ux = Math.cos(rad(a.phi[l])), uy = -Math.sin(rad(a.phi[l])); d += `<text x="${p(x + ux * 15)}" y="${p(y + uy * 15 + 5)}" text-anchor="middle" font-family="'IM Fell English', serif" font-style="italic" font-size="${hi ? 17 : 14}" fill="${col}">y<tspan font-size="0.65em" dy="3">${n.slice(1)}</tspan></text>`; }
    });
    d += `<circle cx="${cx}" cy="${cy}" r="3" fill="${ink}"/>`;
    return d;
  };
  let c = dial(750, 296, 200, 0, true) + dial(250, 300, 150, 1, false) + dial(1250, 300, 150, 2, false);
  c += `<path d="M${250 + 176},300 H${750 - 226} M${750 + 226},300 H${1250 - 176}" stroke="${ink}" stroke-width="0.6" stroke-dasharray="1 4"/>`;
  c += `<text x="250" y="${300 + 150 + 52}" text-anchor="middle" font-family="'IM Fell English', serif" font-size="17" fill="${ink}">II. <tspan font-style="italic">Clarity</tspan></text>`;
  c += `<text x="1250" y="${300 + 150 + 52}" text-anchor="middle" font-family="'IM Fell English', serif" font-size="17" fill="${ink}">III. <tspan font-style="italic">Style &amp; length</tspan></text>`;
  c += `<text x="750" y="${296 + 200 + 42}" text-anchor="middle" font-family="'IM Fell English', serif" font-size="17" fill="${ink}">I. <tspan font-style="italic">Substance</tspan></text>`;
  c += `<text x="60" y="54" font-family="'IM Fell English', serif" font-size="15" letter-spacing="3" fill="${ink}">PLATE I</text><text x="1440" y="54" text-anchor="end" font-family="'IM Fell English', serif" font-style="italic" font-size="16" fill="${ink}">Preferences in three planes</text>`;
  c += `<rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="none" stroke="${ink}" stroke-width="1.4"/><rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="${ink}" stroke-width="0.5"/>`;
  s += `<g filter="url(#inkbleed)">${c}</g><rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  writeFileSync(join(out, 'cover-plate.html'), page(s));
}

// ---------- 3. deep field ----------
{
  seed = 77;
  let s = `<defs>
  <radialGradient id="sky" cx="50%" cy="45%" r="80%"><stop offset="0" stop-color="#0d1418"/><stop offset="0.7" stop-color="#070b0d"/><stop offset="1" stop-color="#030506"/></radialGradient>
  <linearGradient id="band" x1="0" y1="0" x2="1" y2="1"><stop offset="0.15" stop-color="#fff" stop-opacity="0"/><stop offset="0.48" stop-color="#fff" stop-opacity="1"/><stop offset="0.85" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="bandR"><stop offset="0" stop-color="#fff"/><stop offset="0.55" stop-color="#fff" stop-opacity="0.6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="bandMask"><ellipse cx="750" cy="300" rx="1050" ry="200" fill="url(#bandR)" transform="rotate(-14 750 300)"/></mask>
  <filter id="neb" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0035 0.009" numOctaves="5" seed="21"/><feColorMatrix type="matrix" values="0.25 0 0 0 0.05  0.35 0 0 0 0.06  0.45 0 0 0 0.08  1.4 0 0 0 -0.55"/></filter>
  <filter id="neb2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.014" numOctaves="4" seed="44"/><feColorMatrix type="matrix" values="0.7 0 0 0 0.12  0.35 0 0 0 0.05  0.2 0 0 0 0.03  1.3 0 0 0 -0.62"/></filter>
  <filter id="blur1"><feGaussianBlur stdDeviation="0.9"/></filter><filter id="blur2"><feGaussianBlur stdDeviation="2.4"/></filter>
  <filter id="textglow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b"/><feFlood flood-color="#9fd0c4" flood-opacity="0.35"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs><rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g mask="url(#bandMask)"><rect width="${W}" height="${H}" filter="url(#neb)"/><rect width="${W}" height="${H}" filter="url(#neb2)" opacity="0.8"/></g>`;
  const tint = ['#ffffff', '#ffffff', '#fff4dc', '#dbe8ff', '#ffe2c2', '#cfe6dc'];
  // dense band stars
  for (let i = 0; i < 2600; i++) {
    const t = rnd(), off = (rnd() + rnd() + rnd() - 1.5) * 150;
    const x = t * W, y = 300 + (t - 0.5) * W * Math.tan(rad(14)) * -1 + off * 1.0;
    if (y < 0 || y > H) continue;
    s += `<circle cx="${p(x)}" cy="${p(y)}" r="${(rnd() ** 4 * 1.3 + 0.25).toFixed(2)}" fill="${tint[Math.floor(rnd() * tint.length)]}" opacity="${(0.25 + rnd() * 0.7).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 900; i++) s += `<circle cx="${p(rnd() * W)}" cy="${p(rnd() * H)}" r="${(rnd() ** 4 * 1.4 + 0.25).toFixed(2)}" fill="${tint[Math.floor(rnd() * tint.length)]}" opacity="${(0.2 + rnd() * 0.75).toFixed(2)}"/>`;
  // small galaxies
  const gal = ['#ffcf9a', '#ffe8c8', '#bcd4ff', '#f4b183', '#e8e0ff'];
  for (let i = 0; i < 55; i++) {
    const x = rnd() * W, y = rnd() * H, rx = 2 + rnd() * 6, ry = rx * (0.25 + rnd() * 0.5), c = gal[Math.floor(rnd() * gal.length)];
    s += `<ellipse cx="${p(x)}" cy="${p(y)}" rx="${p(rx)}" ry="${p(ry)}" fill="${c}" opacity="${(0.35 + rnd() * 0.4).toFixed(2)}" transform="rotate(${p(rnd() * 180)} ${p(x)} ${p(y)})" filter="url(#blur1)"/><circle cx="${p(x)}" cy="${p(y)}" r="${(rx * 0.22).toFixed(2)}" fill="#fff" opacity="0.7"/>`;
  }
  // bright stars with spikes
  for (let i = 0; i < 9; i++) {
    const x = rnd() * W, y = rnd() * H, L = 10 + rnd() * 18, c = tint[Math.floor(rnd() * 3) + 2];
    if (Math.abs(x - 750) < 470 && Math.abs(y - 300) < 70) continue;
    s += `<circle cx="${p(x)}" cy="${p(y)}" r="5" fill="${c}" opacity="0.55" filter="url(#blur2)"/><circle cx="${p(x)}" cy="${p(y)}" r="1.6" fill="#fff"/>`;
    for (let k = 0; k < 6; k++) { const a = rad(k * 60 + 30); s += `<line x1="${p(x)}" y1="${p(y)}" x2="${p(x + L * Math.cos(a) * (k % 3 === 0 ? 1.4 : 1))}" y2="${p(y + L * Math.sin(a) * (k % 3 === 0 ? 1.4 : 1))}" stroke="${c}" stroke-width="0.9" opacity="0.6"/>`; }
  }
  s += `<text x="750" y="320" text-anchor="middle" font-family="'EB Garamond', serif" font-size="80" fill="#f5efe2" filter="url(#textglow)">${SIGNED(80)}</text>`;
  writeFileSync(join(out, 'cover-deepfield.html'), page(s));
}
console.log('done');

// Cover images for the "Teaching Agents to Code Reliably" project page (1500 x 600, X article header shape).
// Writes HTML pages into argv[2]. Render them to PNG with headless Chrome at 2x.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const W = 1500, H = 600;
let seed = 3;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const p = x => (+x).toFixed(1);
const FONTS = `<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Caveat:wght@500;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">`;
const page = svg => `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}<style>html,body{margin:0;padding:0;background:#000}svg{display:block}</style></head><body><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${svg}</svg></body></html>`;
const head = (x, y, ang, c, h = 10) => { const ca = Math.cos(ang), sa = Math.sin(ang), bx = x - h * ca, by = y - h * sa, nx = x - h * 0.6 * ca, ny = y - h * 0.6 * sa, px = -sa * h * 0.4, py = ca * h * 0.4; return `<path d="M${p(x)},${p(y)}L${p(bx + px)},${p(by + py)}L${p(nx)},${p(ny)}L${p(bx - px)},${p(by - py)}Z" fill="${c}"/>`; };
const QA = (x1, y1, cx, cy, x2, y2, c, w = 2.2, h = 13) => { const a = Math.atan2(y2 - cy, x2 - cx); return `<path d="M${p(x1)},${p(y1)} Q${p(cx)},${p(cy)} ${p(x2 - h * 0.6 * Math.cos(a))},${p(y2 - h * 0.6 * Math.sin(a))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>` + head(x2, y2, a, c, h); };
const T = (x, y, s, o = {}) => `<text x="${p(x)}" y="${p(y)}" font-size="${o.s || 20}"${o.a ? ` text-anchor="${o.a}"` : ''} fill="${o.c || '#fff'}" font-family="${o.f || "'EB Garamond', serif"}"${o.i ? ' font-style="italic"' : ''}${o.w ? ` font-weight="${o.w}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}>${s}</text>`;
// Real kill matrix of the matplotlib-21568 rollout (OpenReview author response, Table R2)
const K = [[1, 0, 1, 0, 0, 0], [1, 1, 0, 0, 1, 0], [0, 1, 0, 0, 1, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 1], [0, 0, 1, 1, 0, 0], [1, 0, 0, 0, 1, 0], [0, 1, 0, 0, 0, 1]];

// ---------- 1. chalkboard ----------
{
  seed = 41;
  const chalk = '#f2efe6', yel = '#f1e3a0', grn = '#b9e0c3', pink = '#f0b5a6', blue = '#b7d3ea';
  let s = `<defs>
  <linearGradient id="board" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26332e"/><stop offset="1" stop-color="#18221e"/></linearGradient>
  <filter id="smudge" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0045 0.009" numOctaves="3" seed="17"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.45 0 0 0 -0.2"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.5 0 0 0 -0.18"/></filter>
  <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="1" seed="8" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.8 0 0 0 -0.72" result="ga"/><feComposite in="d" in2="ga" operator="in"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="14"/></filter>
  </defs><rect width="${W}" height="${H}" fill="url(#board)"/><rect width="${W}" height="${H}" filter="url(#smudge)"/>`;
  for (let i = 0; i < 6; i++) { const y = 60 + rnd() * 480, x = rnd() * 1000; s += `<path d="M${p(x)},${p(y)} q160,${p((rnd() - 0.5) * 60)} 380,${p((rnd() - 0.5) * 40)}" stroke="#fff" stroke-opacity="0.04" stroke-width="${p(40 + rnd() * 40)}" fill="none" stroke-linecap="round" filter="url(#soft)"/>`; }
  let c = '';
  // left, the repository
  const files = ['lib/ascii.py', 'lib/utils.py', 'lib/core.py', 'tests/'];
  files.forEach((f, i) => { const y = 120 + i * 78; c += `<rect x="150" y="${y}" width="170" height="44" rx="4" fill="none" stroke="${i === 1 ? grn : chalk}" stroke-width="2"/>` + T(166, y + 29, f, { s: 20, c: i === 1 ? grn : chalk, f: "'JetBrains Mono', monospace" }); });
  c += T(235, 100, 'the repository', { a: 'middle', s: 28, c: yel, f: 'Caveat' });
  for (let k = 0; k < 4; k++) c += QA(70, 300 + k * 6, 92, 170, 146, 136 + k * 6, pink, 2.2, 12);
  c += T(56, 330, 'base', { a: 'middle', s: 26, c: pink, f: 'Caveat' });
  c += QA(410, 300, 380, 210, 324, 196, grn, 3, 15) + QA(410, 306, 380, 250, 324, 214, grn, 3, 15);
  c += QA(412, 316, 396, 380, 324, 370, blue, 2, 12) + T(420, 330, 'trained', { s: 26, c: grn, f: 'Caveat' }) + T(400, 404, 'reproduce first', { s: 24, c: blue, f: 'Caveat' });
  c += `<path d="M334,134 l16,16 m0,-16 l-16,16" stroke="${pink}" stroke-width="2.6"/>` + `<path d="M330,238 l8,9 l15,-18" fill="none" stroke="${grn}" stroke-width="3"/>`;
  // centre, differential verification
  c += T(760, 96, 'a fix is real when', { a: 'middle', s: 30, c: yel, f: 'Caveat' });
  c += T(760, 156, 'repro( patched ) passes', { a: 'middle', s: 42, c: chalk, i: 1 });
  c += T(760, 214, 'repro( reverted ) fails', { a: 'middle', s: 42, c: chalk, i: 1 });
  c += `<path d="M560,234 q200,14 400,-2" stroke="${yel}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  c += T(760, 330, `<tspan font-style="italic">c̃</tspan><tspan font-size="0.62em" dy="9" font-style="italic">i</tspan><tspan dy="-9" dx="10">=</tspan><tspan dx="10">Σ</tspan><tspan font-size="0.55em" dy="14" font-style="italic">m caught by i</tspan><tspan dy="-14" dx="12" font-style="italic">ω</tspan><tspan font-size="0.62em" dy="9" font-style="italic">m</tspan><tspan dy="-9"> / </tspan><tspan font-style="italic">κ</tspan><tspan font-size="0.62em" dy="9" font-style="italic">m</tspan>`, { a: 'middle', s: 44, c: chalk });
  c += T(760, 384, 'each catch is split among the assertions that make it', { a: 'middle', s: 27, c: blue, f: 'Caveat' });
  // mini graph, attempts vs coverage
  c += `<path d="M560,540 h320 M560,540 v-110" stroke="${chalk}" stroke-width="2" fill="none"/>` + head(886, 540, 0, chalk, 12) + head(560, 424, -Math.PI / 2, chalk, 12);
  let base = '', tr = ''; for (let k = 0; k <= 30; k++) { const t = k / 30; base += `${k ? 'L' : 'M'}${p(560 + t * 300)},${p(530 - 50 * (1 - Math.exp(-4 * t)))}`; tr += `${k ? 'L' : 'M'}${p(560 + t * 300)},${p(530 - 95 * (1 - Math.exp(-2.2 * t)))}`; }
  c += `<path d="${base}" stroke="${pink}" stroke-width="3" fill="none"/><path d="${tr}" stroke="${grn}" stroke-width="3" fill="none"/>`;
  c += T(870, 478, 'base', { s: 24, c: pink, f: 'Caveat' }) + T(870, 440, 'trained', { s: 24, c: grn, f: 'Caveat' }) + T(720, 574, 'more attempts', { a: 'middle', s: 24, c: chalk, f: 'Caveat' });
  // right, kill matrix
  const kx = 1080, ky = 130, cw = 46, ch = 42;
  c += T(kx + 3 * cw, 96, 'the kill matrix', { a: 'middle', s: 30, c: yel, f: 'Caveat' });
  for (let j = 0; j < 6; j++) c += T(kx + j * cw + cw / 2, ky - 8, `a${j + 1}`, { a: 'middle', s: 22, c: chalk, i: 1 });
  K.forEach((row, i) => {
    c += T(kx - 14, ky + i * ch + 28, `V${i + 1}`, { a: 'end', s: 22, c: chalk, f: 'Caveat' });
    row.forEach((on, j) => { const x = kx + j * cw, y = ky + i * ch; c += `<rect x="${x + 4}" y="${y + 4}" width="${cw - 8}" height="${ch - 8}" rx="4" fill="none" stroke="${chalk}" stroke-opacity="0.45" stroke-width="1.4"/>`; if (on) c += `<path d="M${x + 13},${y + 21} l7,8 l14,-17" fill="none" stroke="${grn}" stroke-width="3" stroke-linecap="round"/>`; });
  });
  c += T(kx + 3 * cw, ky + 8 * ch + 34, '0 of 8 wrong versions survive', { a: 'middle', s: 27, c: grn, f: 'Caveat' });
  s += `<g filter="url(#chalk)">${c}</g><rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.35"/>`;
  s += `<rect y="${H - 16}" width="${W}" height="16" fill="#3b2c20"/><rect y="${H - 18}" width="${W}" height="3" fill="#5a4430"/>`;
  writeFileSync(join(out, 'cover-chalkboard.html'), page(s));
  // The same board laid out for a 1200 x 630 link-preview card (X, LinkedIn, Slack), so no side gets cropped.
  const OW = 1200, OH = 630, defs = s.slice(0, s.indexOf('</defs>') + 7);
  let o = defs + `<rect width="${OW}" height="${OH}" fill="url(#board)"/><rect width="${OW}" height="${OH}" filter="url(#smudge)"/>`;
  o += `<g transform="translate(0,${(OH - H * 0.8) / 2 - 8}) scale(0.8)"><g filter="url(#chalk)">${c}</g></g>`;
  o += `<rect width="${OW}" height="${OH}" filter="url(#grain)" opacity="0.35"/><rect y="${OH - 16}" width="${OW}" height="16" fill="#3b2c20"/><rect y="${OH - 18}" width="${OW}" height="3" fill="#5a4430"/>`;
  writeFileSync(join(out, 'og-chalkboard.html'), `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}<style>html,body{margin:0;padding:0;background:#000}svg{display:block}</style></head><body><svg width="${OW}" height="${OH}" viewBox="0 0 ${OW} ${OH}" xmlns="http://www.w3.org/2000/svg">${o}</svg></body></html>`);
}

// ---------- 2. blueprint ----------
{
  const bg = '#173a63', ln = '#dce9f7', dim = '#9fc0e3';
  let s = `<defs><pattern id="g1" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20,0 V20 H0" fill="none" stroke="#2c5687" stroke-width="0.6"/></pattern><pattern id="g2" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100,0 V100 H0" fill="none" stroke="#3b6a9e" stroke-width="1"/></pattern>
  <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.25 0 0 0 -0.08"/></filter>
  <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="${bg}"/><rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/><rect width="${W}" height="${H}" filter="url(#paper)"/>`;
  const L = (x1, y1, x2, y2, w = 1.4, dash = '') => `<line x1="${p(x1)}" y1="${p(y1)}" x2="${p(x2)}" y2="${p(y2)}" stroke="${ln}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${ln}" stroke-width="1.6"/>`;
  const M = "'JetBrains Mono', monospace";
  const tree = (x, y, title, patched) => {
    let q = box(x, y, 250, 210) + T(x + 125, y - 14, title, { a: 'middle', s: 15, c: ln, f: M, ls: 3 });
    const rows = [['repo/', 0], ['lib/', 1], ['ascii.py', 2], ['utils.py', 2], ['core.py', 2], ['repro.py', 1]];
    rows.forEach(([n, d], i) => { const yy = y + 34 + i * 28; q += T(x + 22 + d * 22, yy, n, { s: 15, c: n === 'utils.py' ? '#ffe9a8' : ln, f: M }); if (d) q += L(x + 14 + d * 22, yy - 5, x + 18 + d * 22, yy - 5, 1); });
    q += patched ? `<rect x="${x + 150}" y="${y + 107}" width="80" height="22" fill="none" stroke="#ffe9a8" stroke-dasharray="4 3"/>` + T(x + 190, y + 123, '+ fix', { a: 'middle', s: 13, c: '#ffe9a8', f: M }) : T(x + 190, y + 123, 'reverted', { a: 'middle', s: 13, c: dim, f: M });
    return q;
  };
  s += tree(360, 120, 'PATCHED TREE', true) + tree(890, 120, 'REVERTED TREE', false);
  // dimension lines and flow
  s += L(360, 360, 610, 360, 1) + L(360, 352, 360, 368) + L(610, 352, 610, 368) + T(485, 384, 'repro.py → PASS', { a: 'middle', s: 15, c: ln, f: M });
  s += L(890, 360, 1140, 360, 1) + L(890, 352, 890, 368) + L(1140, 352, 1140, 368) + T(1015, 384, 'repro.py → FAIL', { a: 'middle', s: 15, c: ln, f: M });
  s += `<path d="M485,400 V440 H1015 V400" fill="none" stroke="${ln}" stroke-width="1.4"/>` + L(750, 440, 750, 470) + head(750, 478, Math.PI / 2, ln, 11);
  s += box(580, 482, 340, 44) + T(750, 510, 'DIFFERENTIAL CONFIRMED · STOP', { a: 'middle', s: 14, c: '#ffe9a8', f: M, ls: 1 });
  s += `<path d="M615,225 C700,180 800,180 885,225" fill="none" stroke="${dim}" stroke-width="1.2" stroke-dasharray="6 5"/>` + head(885, 225, 0.5, dim, 10) + T(750, 178, 'revert the patch', { a: 'middle', s: 14, c: dim, f: M });
  // left: search grid
  s += T(70, 100, 'CANDIDATE CELLS', { s: 14, c: ln, f: M, ls: 3 });
  const st = [['0', 0], ['0.3', 0], ['1.2', 1], ['', 0], ['', 0], ['', 0], ['', 0], ['', 0]];
  for (let i = 0; i < 8; i++) { const x = 70 + (i % 2) * 110, y = 120 + Math.floor(i / 2) * 68; s += `<rect x="${x}" y="${y}" width="96" height="54" fill="${st[i][1] ? '#ffe9a8' : 'none'}" fill-opacity="${st[i][1] ? 0.18 : 0}" stroke="${ln}" stroke-width="1.2"${st[i][0] ? '' : ' stroke-dasharray="4 4"'}/>` + T(x + 48, y + 34, st[i][0] || '·', { a: 'middle', s: 18, c: st[i][1] ? '#ffe9a8' : ln, f: M }); }
  s += T(70, 418, 'location × approach', { s: 13, c: dim, f: M });
  // right: kill matrix
  const kx = 1230, ky = 120, cs = 30;
  s += T(kx, 100, 'KILL MATRIX K', { s: 14, c: ln, f: M, ls: 3 });
  K.forEach((row, i) => row.forEach((on, j) => { const x = kx + j * cs, y = ky + i * cs; s += `<rect x="${x}" y="${y}" width="${cs - 5}" height="${cs - 5}" fill="${on ? ln : 'none'}" fill-opacity="${on ? 0.85 : 0}" stroke="${ln}" stroke-width="1"/>`; }));
  s += T(kx, ky + 8 * cs + 22, 'rows: wrong versions', { s: 12, c: dim, f: M }) + T(kx, ky + 8 * cs + 40, 'cols: assertions', { s: 12, c: dim, f: M });
  // title block
  s += box(1050, 470, 410, 96) + L(1050, 500, 1460, 500, 1) + L(1300, 500, 1300, 566, 1);
  s += T(1062, 492, 'TEACHING AGENTS TO CODE RELIABLY', { s: 14, c: ln, f: M, ls: 1.5 });
  s += T(1062, 524, 'DWG  DIFFERENTIAL VERIFICATION', { s: 11.5, c: dim, f: M }) + T(1062, 548, 'SCALE  1:500 ISSUES', { s: 11.5, c: dim, f: M });
  s += T(1312, 524, 'ICLR 2027', { s: 13, c: '#ffe9a8', f: M }) + T(1312, 548, 'SHEET 1 OF 1', { s: 11.5, c: dim, f: M });
  s += `<rect x="20" y="20" width="${W - 40}" height="${H - 40}" fill="none" stroke="${ln}" stroke-width="2"/><rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="${ln}" stroke-width="0.7"/>`;
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  writeFileSync(join(out, 'cover-blueprint.html'), page(s));
}

// ---------- 3. terminal ----------
{
  seed = 9;
  const M = "'JetBrains Mono', monospace";
  let s = `<defs><radialGradient id="bg" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#18211d"/><stop offset="1" stop-color="#0a0e0c"/></radialGradient>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity="0.55"/></filter>
  <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#2a3530"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#dots)"/>`;
  const win = (x, y, w, h, title) => `<g filter="url(#shadow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#121815" stroke="#2c3832"/></g><rect x="${x}" y="${y}" width="${w}" height="36" rx="12" fill="#1a221e"/><rect x="${x}" y="${y + 24}" width="${w}" height="12" fill="#1a221e"/>` + ['#e06c5a', '#e5b45b', '#7fbf7f'].map((c, i) => `<circle cx="${x + 22 + i * 20}" cy="${y + 18}" r="6" fill="${c}"/>`).join('') + T(x + w / 2, y + 23, title, { a: 'middle', s: 13, c: '#8a988f', f: M });
  // diff window
  s += win(70, 70, 620, 300, 'lib/utils.py');
  const diff = [[' ', '590', 'def check_sep(text, seps):', '#c9d4cc'], [' ', '591', '    for c in text:', '#c9d4cc'], ['-', '595', '        if c in BAD:', '#e8907f'], ['+', '595', '        if c in BAD - {"|"}:', '#9fdcae'], [' ', '596', '            raise ValueError(c)', '#c9d4cc'], ['+', '597', '    return text.split("|")', '#9fdcae'], [' ', '598', '', '#c9d4cc']];
  diff.forEach(([m, n, code, c], i) => { const y = 132 + i * 30; if (m !== ' ') s += `<rect x="72" y="${y - 21}" width="616" height="28" fill="${m === '+' ? '#1f3a2a' : '#3a221e'}"/>`; s += T(92, y, n, { s: 15, c: '#55635b', f: M }) + T(140, y, m, { s: 16, c, f: M }) + T(162, y, code.replace(/</g, '&lt;').replace(/ /g, '\u00a0'), { s: 16, c, f: M }); });
  // test run window
  s += win(760, 70, 670, 460, 'pytest  ·  mutation gauntlet');
  const lines = [['$ pytest test_sep.py --mutants 8', '#c9d4cc'], ['', ''], ...K.map((r, i) => [`V${i + 1}  ${['logic', 'value', 'control', 'boundary', 'effect', 'boundary', 'value', 'control'][i].padEnd(9)} killed by ${r.map((o, j) => o ? `a${j + 1}` : '').filter(Boolean).join(' ')}`, '#9fdcae']), ['', ''], ['survivors  0 / 8', '#f1e3a0'], ['gate open  ·  assertion credit paid', '#9fdcae']];
  lines.forEach(([t, c], i) => { if (!t) return; const y = 136 + i * 28; const killed = t.includes('killed'); s += T(790, y, killed ? '✓' : '', { s: 16, c: '#9fdcae', f: M }) + T(killed ? 818 : 790, y, t.replace(/ /g, '\u00a0'), { s: 16, c, f: M }); });
  s += `<rect x="1142" y="${136 + 12 * 28 - 17}" width="11" height="21" fill="#9fdcae" opacity="0.85"/>`;
  // left bottom: big numbers
  s += T(80, 450, '31.9%', { s: 56, c: '#6f7d75', f: M, w: 700 }) + T(300, 450, '→', { s: 50, c: '#6f7d75', f: M }) + T(370, 450, '43.0%', { s: 56, c: '#9fdcae', f: M, w: 700 }) + T(80, 490, 'pass@1, held-out SWE-bench Verified', { s: 16, c: '#8a988f', f: M });
  s += T(80, 540, 'false acceptance 30.0% → 12.6%', { s: 18, c: '#c9d4cc', f: M });
  writeFileSync(join(out, 'cover-terminal.html'), page(`<g>${s}</g>`));
}
console.log('done');

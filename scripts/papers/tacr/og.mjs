// Link-preview card for the project page (1200 x 630). Writes og.html into argv[2].
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const G = '#3d644b', B = '#b5653d', INK = '#282e29', MU = '#657066';
let s = `<rect width="1200" height="630" fill="#f7f5ef"/><rect x="28" y="28" width="1144" height="574" fill="#fffdf8" stroke="#dce1d5"/>`;
s += `<rect x="80" y="84" width="150" height="34" rx="17" fill="#e2ebdf"/><text x="155" y="107" text-anchor="middle" font-family="-apple-system,Helvetica,sans-serif" font-size="16" letter-spacing="2" fill="${G}">ICLR 2027</text>`;
s += `<text x="80" y="212" font-family="'EB Garamond',serif" font-size="76" fill="${INK}">Teaching Agents</text><text x="80" y="292" font-family="'EB Garamond',serif" font-size="76" fill="${INK}">to Code Reliably</text>`;
s += `<text x="80" y="360" font-family="'EB Garamond',serif" font-size="24" fill="${MU}">Search more locations. Write tests that</text><text x="80" y="392" font-family="'EB Garamond',serif" font-size="24" fill="${MU}">catch your own wrong patches.</text>`;
s += `<text x="80" y="520" font-family="-apple-system,Helvetica,sans-serif" font-size="44" font-weight="600" fill="${G}">31.9% → 43.0%</text><text x="80" y="552" font-family="'EB Garamond',serif" font-size="21" fill="${MU}">pass@1 on held-out SWE-bench Verified issues</text>`;
// right: variants caught
const x0 = 720, y0 = 200;
s += `<text x="${x0}" y="${y0 - 40}" font-family="'EB Garamond',serif" font-size="22" fill="${INK}">eight wrong versions of a patch</text>`;
const row = (y, label, c, kills) => { let r = `<text x="${x0}" y="${y - 22}" font-family="'EB Garamond',serif" font-size="19" fill="${c}">${label}</text>`; for (let i = 0; i < 8; i++) { const x = x0 + i * 50, k = kills.includes(i); r += `<rect x="${x}" y="${y}" width="40" height="40" rx="6" fill="${k ? '#dfe9dc' : '#f3e1d6'}"/>` + (k ? `<path d="M${x + 12},${y + 21} l6,7 l11,-15" fill="none" stroke="${G}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : `<circle cx="${x + 20}" cy="${y + 20}" r="8" fill="none" stroke="${B}" stroke-width="2.6"/>`); } return r; };
s += row(y0 + 40, 'a shallow test misses 7 of 8', B, [0]) + row(y0 + 170, 'the trained test catches all 8', G, [0, 1, 2, 3, 4, 5, 6, 7]);
writeFileSync(join(out, 'og.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=EB+Garamond&display=swap" rel="stylesheet"><style>body{margin:0}svg{display:block}</style></head><body><svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">${s}</svg></body></html>`);

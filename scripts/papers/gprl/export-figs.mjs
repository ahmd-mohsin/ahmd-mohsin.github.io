// Writes one HTML page per post figure into argv[2], named by its figure number in the post.
// Render with headless Chrome, then trim (see the shell loop in the README note of this folder).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const gen = readFileSync(join(root, 'src/components/papers/posts/gprl/generated.ts'), 'utf8');
const json = name => { const i = gen.indexOf('= {', gen.indexOf(`export const ${name}`)) + 2; return JSON.parse(gen.slice(i, gen.indexOf('};', i) + 1)); };
const FIGS = json('FIGS'), ANSWERS = json('ANSWERS');
const PROMPT = JSON.parse(gen.match(/export const PROMPT = (".*");/)[1]);
const post = readFileSync(join(root, 'src/components/papers/posts/Gprl.tsx'), 'utf8');
const order = [...post.matchAll(/<Fig id="(f\d+)" n=\{(\d+)\}/g)].map(m => [m[1], +m[2]]);
const FONT = `<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" rel="stylesheet">`;
const css = `html,body{margin:0;background:#fffdf8}body{padding:36px;font-family:'EB Garamond',Georgia,serif;color:#282e29}`;
const list = [];
for (const [id, n] of order) {
  const w = +FIGS[id].match(/viewBox="0 0 (\d+)/)[1];
  writeFileSync(join(out, `fig${String(n).padStart(2, '0')}.html`), `<!DOCTYPE html><html><head><meta charset="utf-8">${FONT}<style>${css}svg{display:block;width:${w}px;height:auto}</style></head><body>${FIGS[id]}</body></html>`);
  list.push(`fig${String(n).padStart(2, '0')} ${w + 72}`);
}
// Figure 10, the prompt and the eight responses
const preview = t => { const w = t.split('\n').filter(l => l.trim() && !l.startsWith('## ') && !/^\*\*.*\*\*$/.test(l.trim())).join(' ').replace(/[#*]/g, '').split(/\s+/); return w.length > 40 ? w.slice(0, 38).join(' ') + ' …' : w.join(' '); };
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const cards = Object.entries(ANSWERS).map(([k, a]) => {
  const c = k === 'y1' ? '#3d644b' : k === 'y7' ? '#b5653d' : '#a3a99f', hi = k === 'y1' || k === 'y7';
  return `<div class="card" style="border-color:${hi ? c : '#dce1d5'};box-shadow:${hi ? `inset 3px 0 0 ${c}` : 'none'}"><div class="h"><span class="y" style="color:${hi ? c : '#282e29'}">y<sub>${k.slice(1)}</sub></span>${a.tags.map(t => `<span class="chip">${t}</span>`).join('')}<span class="w">${a.words} words</span></div><div class="bar"><i style="width:${Math.max(1.5, 100 * a.words / 552)}%;background:${c}"></i></div><p>${esc(preview(a.text))}</p></div>`;
}).join('');
writeFileSync(join(out, 'fig10.html'), `<!DOCTYPE html><html><head><meta charset="utf-8">${FONT}<style>${css}
.wrap{width:1000px}.prompt{border:1px solid #282e29;border-radius:6px;padding:12px 16px;margin-bottom:14px}.prompt span{display:block;font:12px -apple-system,sans-serif;color:#657066;margin-bottom:4px}.prompt p{margin:0;font-style:italic;font-size:21px;line-height:1.35}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.card{border:1px solid #dce1d5;border-radius:6px;background:#fff;padding:10px 12px}.h{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.y{font-style:italic;font-size:20px;margin-right:2px}.y sub{font-style:normal;font-size:12px}
.chip{font:11px -apple-system,sans-serif;color:#657066;border:1px solid #dce1d5;border-radius:9px;padding:1px 6px}.w{font:11px -apple-system,sans-serif;color:#657066;margin-left:auto}.bar{height:5px;background:#e8ebe3;border-radius:3px;margin-top:8px;overflow:hidden}.bar i{display:block;height:100%}.card p{font-size:15px;line-height:1.4;margin:8px 0 2px}
</style></head><body><div class="wrap"><div class="prompt"><span>The prompt</span><p>${esc(PROMPT)}</p></div><div class="grid">${cards}</div></div></body></html>`);
list.push('fig10 1072');
writeFileSync(join(out, 'list.txt'), list.sort().join('\n') + '\n');
console.log(list.length, 'figures');

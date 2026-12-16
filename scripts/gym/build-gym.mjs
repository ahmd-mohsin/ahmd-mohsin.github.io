/**
 * Re-theme a Formbook export for the site and publish it at /body/gym/.
 *
 *   node scripts/gym/build-gym.mjs [Formbook.html]
 *
 * Formbook's script is left untouched, so saved copies, imports and the
 * browser storage key keep working. This only:
 *   - drops the embedded DM Sans / Barlow fonts and uses the site's fonts,
 *   - layers scripts/gym/site-theme.css over Formbook's CSS,
 *   - adds the site's "am." mark to the header, linking back to /body/,
 *   - swaps the "download this file" fallback (and its 250 KB image) for a line of text,
 *   - recolours the progress chart to the site palette.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";

const src = process.argv[2] ?? "Formbook.html";
const OUT = new URL("../../public/body/gym/index.html", import.meta.url);
const theme = await readFile(new URL("./site-theme.css", import.meta.url), "utf8");
let html = await readFile(src, "utf8");

function swap(from, to) {
  if (typeof from === "string" ? !html.includes(from) : !from.test(html)) {
    throw new Error(`Formbook changed: could not find ${from}`);
  }
  html = html.replace(from, to);
}

// Head: title, light theme colour, no indexing, site fonts.
swap(/<title>[^<]*<\/title>/, "<title>Gym log · Muhammad Ahmed Mohsin</title>");
swap(/<meta name="theme-color" content="[^"]*">/,
  '<meta name="theme-color" content="#f7f5ef">\n<meta name="robots" content="noindex">\n' +
  '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&display=swap">');

// CSS: remove the embedded fonts and their licence text, then add the site theme last.
swap(/<style>[\s\S]*?\n(?=:root\{)/, "<style>\n");
swap("</style>", theme + "</style>");

// Header: the site mark next to the Formbook wordmark.
swap(/(<button class="brand"[\s\S]*?<\/button>)/,
  '<div class="line"><a class="homelink" href="/body/" aria-label="Back to the Body page">am.</a>$1</div>');

// No-JavaScript fallback.
swap(/<main class="wrap" id="app">[\s\S]*?<\/main>/,
  '<main class="wrap" id="app"><section class="panel pad" style="margin:24px auto;max-width:720px"><h2>Gym log</h2>' +
  '<p style="margin-top:10px">Turn on JavaScript to log sets and see the exercise demos.</p></section></main>');

// Progress chart colours.
for (const [a, b] of [["#297450", "#3d644b"], ["#c5f26e", "#dce7d7"], ["#164d37", "#3d644b"], ["#142d27", "#282e29"], ["#52675c", "#657066"], ["#d8e2db", "#dce1d5"]]) {
  html = html.replaceAll(`"${a}"`, `"${b}"`);
}

await mkdir(new URL(".", OUT), { recursive: true });
await writeFile(OUT, html);
console.log(`Wrote public/body/gym/index.html (${(html.length / 1024).toFixed(0)} KB)`);

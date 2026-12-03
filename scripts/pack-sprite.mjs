/**
 * Trim and repack a grid sprite sheet for the <Sprite> component.
 *
 *   node scripts/pack-sprite.mjs <sheet.png> <out.webp> <cols> <rows> <cellPx>
 *
 * Finds the union bounding box of visible pixels across all frames, crops
 * every frame to it, repacks the grid at native resolution, and prints the
 * { cols, rows, frameW, frameH } entry to add to `sprites` in Sprite.tsx.
 */
import sharp from "sharp";

const [, , src, out, colsS, rowsS, cellS] = process.argv;
if (!src || !out || !colsS || !rowsS || !cellS) {
  console.error("usage: node scripts/pack-sprite.mjs <sheet.png> <out.webp> <cols> <rows> <cellPx>");
  process.exit(1);
}
const cols = +colsS, rows = +rowsS, cell = +cellS;

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
let minX = cell, minY = cell, maxX = -1, maxY = -1;
for (let r = 0; r < rows; r++)
  for (let c = 0; c < cols; c++)
    for (let y = 0; y < cell; y++)
      for (let x = 0; x < cell; x++) {
        const a = data[((r * cell + y) * W + (c * cell + x)) * 4 + 3];
        if (a > 8) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
const pad = 4;
minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
maxX = Math.min(cell - 1, maxX + pad); maxY = Math.min(cell - 1, maxY + pad);
const bw = maxX - minX + 1, bh = maxY - minY + 1;

const frames = [];
for (let r = 0; r < rows; r++)
  for (let c = 0; c < cols; c++) {
    const input = await sharp(src)
      .extract({ left: c * cell + minX, top: r * cell + minY, width: bw, height: bh })
      .png().toBuffer();
    frames.push({ input, left: c * bw, top: r * bh });
  }
await sharp({ create: { width: cols * bw, height: rows * bh, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite(frames)
  .webp({ quality: 85, alphaQuality: 90, effort: 6 })
  .toFile(out);

console.log(JSON.stringify({ cols, rows, frameW: bw, frameH: bh }));

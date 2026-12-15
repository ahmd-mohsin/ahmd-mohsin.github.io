/**
 * Rebuild authentic publication figures from the PDFs listed in sources.json.
 * Usage: node scripts/publications/extract-figures.mjs /path/to/downloaded/pdfs
 * Requires Poppler (pdftoppm) and the project's existing sharp dependency.
 * Downloads are deliberately separate; no network access is performed here.
 */
import { readFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const sources = JSON.parse(await readFile(new URL("./sources.json", import.meta.url), "utf8"));
const input = resolve(process.argv[2] || "/tmp/portfolio-publications");
const output = resolve("public/publications");
const temp = await mkdtemp(join(tmpdir(), "publication-figures-"));
await mkdir(output, { recursive: true });

try {
  for (const source of sources.filter((item) => item.kind === "extracted")) {
    const pdf = source.localFile ? resolve(source.localFile) : join(input, source.id + ".pdf");
    const page = join(temp, source.id);
    execFileSync("pdftoppm", ["-f", String(source.page), "-singlefile", "-r", "240", "-png", pdf, page], { stdio: "pipe" });
    const scale = 240 / source.cropDpi;
    const [x, y, w, h] = source.crop;
    const cropped = await sharp(page + ".png")
      .extract({ left: Math.round(x * scale), top: Math.round(y * scale), width: Math.round(w * scale), height: Math.round(h * scale) })
      .resize({ width: 1800, withoutEnlargement: true })
      .webp({ quality: 94 })
      .toBuffer();
    await sharp(cropped).toFile(join(output, source.id + ".webp"));
    await sharp(cropped)
      .resize({ width: 552, height: 352, fit: "contain", background: "#ffffff" })
      .extend({ top: 24, bottom: 24, left: 24, right: 24, background: "#ffffff" })
      .webp({ quality: 90 })
      .toFile(join(output, source.id + "-thumb.webp"));
    console.log("Extracted " + source.id + " · figure " + source.figure + " · page " + source.page);
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}

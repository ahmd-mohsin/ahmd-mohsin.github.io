# Publication visuals

The portfolio uses 11 figures extracted from the original papers and 11 original SVG concept illustrations. The illustrations explain research topics; they are not reported measurements or diagrams claimed to come from the papers.

`sources.json` records the source URL, PDF version, one-based page and figure number, crop coordinates, and alt text for each extraction. For conceptual artwork it records the basis of the illustration. `src/lib/publications.ts` connects these assets to the existing bibliography and local write-ups.

The homepage loads small thumbnails. Clicking one opens the full-resolution image in a keyboard-accessible dialog, with its source or conceptual-illustration label. Bibliographic titles, authors, venues, dates, statuses, and existing links are unchanged.

## Rebuilding the original figures

Requires Poppler (`pdftoppm`), Node, and the project's existing `sharp` dependency. Download the exact PDFs listed in `sources.json` into a local directory, named `<id>.pdf`. The PLVR entry uses the existing local `2610.19148v3.pdf` in the repository root. PDFs are inputs, not published assets.

```sh
node scripts/publications/extract-figures.mjs /path/to/downloaded/pdfs
```

Crop coordinates are `[left, top, width, height]` at `cropDpi`. The script scales them to a 240-DPI render, retains original figure colors, and writes full-size and 600×400 thumbnail WebP files to `public/publications/`.

## Editing conceptual illustrations

Edit the diagram definitions in `draw-concepts.mjs`, then run:

```sh
node scripts/publications/draw-concepts.mjs
```

The SVGs are 600×400 and remain sharp when enlarged. If a verified paper figure becomes available, add its source and crop metadata and update the corresponding visual in `src/lib/publications.ts`.

The bibliography and visual arrays in that file share the same ordering. Add or move their corresponding entries together; the selected IDs separately control which four papers appear first.

// Makes ONE web-optimised, watermarked copy of every original in assets/images -> assets/photos
//
//   cd tools && npm install && npm run optimize
//
// Output: assets/photos/look-01.jpg ... look-NN.jpg  (one file per original, nothing else)
//   - longest side max 1800 px, JPEG (mozjpeg), "© Ana Bayarri" signature baked in
//   - EXIF metadata (GPS, camera serial, etc.) is removed
//   - the same file is used for the grid, the lightbox, the hero and the About portrait
//
// Order: the photos in FIRST come first, in that order (look-01 = first entry, ...).
// Every other photo follows, largest file first.
// index.html: hero = look-06, About portrait = look-04, comp card = look-01..05.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(root, "assets", "images");
const OUT = path.join(root, "assets", "photos");

const FIRST = [
  "8d3774e2-273c-4c75-a85a-cce4a1a5d251.JPG",
  "30ab696b-5917-425e-bf78-a7512751411c.JPG",
  "330d0b51-f3e3-457f-bfd0-9fdd461056c3.JPG",
  "7533e406-5aba-4b30-84b6-4d4fa25d87e9.JPG",
  "44495bab-6622-444e-975a-02b3d32f6be6.JPG",
  "a7b218ec-b48b-42a6-8fb2-2d4f586a4568 (1).JPG",
  "be64fb65-9435-43cf-ada8-1c61cacd4fb9.JPG",
  "cc47ff22-9fd8-4a4c-8fcb-64f29f1ad9e6.JPG",
  "DSC09057_PerfectlyClear.jpg",
  "fc19377b-b224-4ae7-be93-2b6baa63f468.JPG",
  "IMG_0034.PNG",
  "IMG_2076.JPG",
  "IMG_4207.JPG",
  "IMG_4699.JPG",
];

const MAX_SIDE = 1800;
const QUALITY = 74;
const WATERMARK = "© Ana Bayarri";

// Some originals have a thin frame/border baked in. Every photo is cropped inward by
// EDGE (fraction of each side) before resizing; files listed in EXTRA_EDGE get a bigger crop.
const EDGE = 0.012;
const EXTRA_EDGE = { "IMG_4207.JPG": 0.04 };

const isImage = (f) => /\.(jpe?g|png|webp|heic|tiff?)$/i.test(f);

const watermark = (w, h) => {
  const size = Math.max(14, Math.round(w * 0.022));
  const pad = Math.round(w * 0.02);
  return Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">` +
      `<text x="${w - pad}" y="${h - pad}" font-family="Helvetica, Arial, sans-serif" font-size="${size}" ` +
      `fill="#ffffff" fill-opacity="0.6" stroke="#000000" stroke-opacity="0.3" stroke-width="1.5" ` +
      `paint-order="stroke" text-anchor="end">${WATERMARK}</text></svg>`
  );
};

const kb = async (f) => Math.round((await fs.stat(f)).size / 1024);

const names = (await fs.readdir(SRC)).filter(isImage);
if (!names.length) {
  console.error(`No images found in ${SRC}`);
  process.exit(1);
}

const missing = FIRST.filter((n) => !names.includes(n));
if (missing.length) console.warn(`Warning: not found in assets/images (skipped): ${missing.join(", ")}`);

const first = FIRST.filter((n) => names.includes(n));
const rest = await Promise.all(
  names
    .filter((n) => !first.includes(n))
    .map(async (name) => ({ name, size: (await fs.stat(path.join(SRC, name))).size }))
);
rest.sort((a, b) => b.size - a.size);
const ordered = [...first, ...rest.map((r) => r.name)];

// start clean so no stale copies (old -lg files, hero.jpg, about.jpg, manifest) are left behind
await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(OUT, { recursive: true });

let total = 0;
for (let i = 0; i < ordered.length; i++) {
  const n = String(i + 1).padStart(2, "0");
  const src = path.join(SRC, ordered[i]);
  const dest = path.join(OUT, `look-${n}.jpg`);

  const rot = await sharp(src).rotate().toBuffer({ resolveWithObject: true });
  const e = EXTRA_EDGE[ordered[i]] ?? EDGE;
  const mx = Math.round(rot.info.width * e);
  const my = Math.round(rot.info.height * e);

  const { data, info } = await sharp(rot.data)
    .extract({ left: mx, top: my, width: rot.info.width - 2 * mx, height: rot.info.height - 2 * my })
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });

  await sharp(data)
    .composite([{ input: watermark(info.width, info.height) }])
    .jpeg({ quality: QUALITY, mozjpeg: true })
    .toFile(dest);

  total += await kb(dest);
  console.log(`look-${n}.jpg  <-  ${ordered[i]}  (${info.width}x${info.height}, ${await kb(dest)} KB)`);
}

console.log(`\nDone: ${ordered.length} photos in assets/photos (${(total / 1024).toFixed(1)} MB total).`);
console.log(`index.html expects PHOTO_COUNT = ${ordered.length}.`);

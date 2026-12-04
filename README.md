# Ana Bayarri — Portfolio

Single-page bilingual (ES / EN) portfolio: plain HTML, CSS and JS in one file. No build step. Deploys on Vercel as a static site.

## Structure

```
index.html      The whole site (styles, scripts, translations inline)
404.html        Not-found page
vercel.json     Clean URLs, security headers, noindex for images/video
robots.txt      Blocks image folders and common AI scrapers
assets/
  favicon.svg
  images/       Ana's web-optimised photos
  video/        Behind-the-scenes video
```

## Preview locally

```bash
cd ~/Desktop/ava-portfolio
npx serve .
```

## Fill in before launch (top of the `<script>` in index.html)

Everything editable is in the "EDIT ME" block:

- `PROFILE`: height (`heightCm`), shoe size (`shoeEU`), hair, eyes, agency name, booking email, phone. Until filled, height/shoe/hair/eyes show a dash on the site and the PDF.
- `milestones`: one entry per badge. Add `href:"https://..."` to make a badge link out. The year of **Pre-Teen Universe Spain** isn't set yet; replace its `y` label with the year.
- `press`: magazine features, interviews and brand campaigns. Fill `t` (title), `o` (outlet), `href` (link). Rows without an `href` show as plain text.
- `works`: the gallery. `CARD` picks which 5 go on the comp card (first = large photo).
- Text in both languages lives in the `T` object (`en` and `es`).
- Also replace "Your Agency", "Your Studio" and the agency email in `T` / `PROFILE` as needed.

## Comp card PDF

The button builds the PDF in the browser (jsPDF from cdnjs) using the current language: 1 large + 4 small photos, height, shoe size, hair, eyes, credits, and representation. It is generated on click, so editing `PROFILE`, `works` or `CARD` updates it automatically. Body measurements (bust / waist / hips) are deliberately not included.

## Photos: protection and optimisation

Right-click saving and dragging are disabled on photos and video, and transparent shields sit over images. This stops casual saving only. Anyone can still get images from the browser's network tools, so the real protection is what you publish:

1. Export web copies only. Never upload originals.
   - Grid: about 900 px on the long edge. Lightbox: about 1600 px. JPEG quality about 70. Aim for under 250 KB each.
   - Bake a small watermark into the 1600 px version.
2. Strip EXIF metadata (it can contain GPS location and camera/serial data): `exiftool -all= *.jpg`
3. Save as `assets/images/look-01.jpg` (grid) and `look-01-lg.jpg` (lightbox), then in `works` use:
   `{src:"/assets/images/look-01.jpg", big:"/assets/images/look-01-lg.jpg", r:"r23", c:"editorial"}`
4. Compress the video (H.264, about 720p, under 10 MB) into `assets/video/` and set `VIDEO_SRC`.

`robots.txt` and the `noimageindex` tags ask search engines and known AI crawlers not to index the images. Well-behaved bots respect them; bad actors don't.

## Deploy

1. `git init && git add . && git commit -m "Initial commit"`, then push to GitHub.
2. Vercel: **Add New > Project**, import the repo, Framework Preset **Other**, leave build settings empty, **Deploy**.
3. Or with the CLI: `npm i -g vercel`, then `vercel` (preview) and `vercel --prod`.

## Connect the domain

1. Project > **Settings > Domains** > add the domain.
2. At the registrar, add the records Vercel shows:
   - Root domain: **A** record -> `76.76.21.21`
   - `www`: **CNAME** record -> `cname.vercel-dns.com`
   (Use the exact values in your dashboard if they differ.)
3. Wait for DNS to propagate. HTTPS is issued automatically.

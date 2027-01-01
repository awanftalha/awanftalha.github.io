// Makes a WebP beside every PNG screen in public/assets/work and public/media.
// The case study components serve it in place of the PNG (light() in
// src/lib/media.js). The PNG stays as the original. Each picture gets whichever
// is smaller: lossless, or quality 90. Skips a PNG when WebP saves nothing.
// Run after adding or changing a PNG: node scripts/webp.mjs
import { readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

let was = 0, now = 0, made = 0;
for (const dir of ['public/assets/work', 'public/media']) {
  const pngs = readdirSync(dir, { recursive: true }).filter((n) => /\.png$/i.test(n)).map((n) => join(dir, n));
  await Promise.all(pngs.map(async (src) => {
    const out = src.replace(/\.png$/i, '.webp');
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) return;
    const [lossless, lossy] = await Promise.all([
      sharp(src).webp({ lossless: true, effort: 6 }).toBuffer(),
      sharp(src).webp({ quality: 90, smartSubsample: true, effort: 6 }).toBuffer(),
    ]);
    const best = lossless.length <= lossy.length ? lossless : lossy;
    const size = statSync(src).size;
    if (best.length >= size * 0.95) { console.log(`skip: ${src}`); return; }
    writeFileSync(out, best);
    was += size; now += best.length; made += 1;
  }));
}
console.log(`${made} made: ${Math.round(was / 1024)} KB → ${Math.round(now / 1024)} KB`);

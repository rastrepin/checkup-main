// Похідні фото лікарів із одного вихідника (норма «Фото лікаря» v1.0 §3, SEO-AUDIT п. 9).
// Вихідник: assets-src/doctors/<slug>-master.(jpg|jpeg|png|webp). Результат комітимо:
//   public/assets/doctors/pages/<slug>-<specialty>-<v>-<ratio>-<w>.webp
//   lib/doctors/photos.json – перелік файлів і розмірів для сторінок.
// 3:4 – ширини 400, 800, 1200 (hero, srcset); 1:1, 4:3, 16:9 – 1200 (schema, og).
// Обрізання: по горизонталі від центру; по вертикалі – фокус на верхній третині (обличчя, ~30% висоти кадру).
// Не збільшуємо: лише ширини ≤ вихідника; якщо жодна не вміщається – одна похідна в натуральній ширині + попередження.
// Існуючі файли не перезаписуємо (кеш immutable): нова зйомка – нова версія в конфігу.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SRC = join(ROOT, 'assets-src/doctors');
const OUT = join(ROOT, 'public/assets/doctors/pages');
const URL_BASE = '/assets/doctors/pages';
const MANIFEST = join(ROOT, 'lib/doctors/photos.json');
const QUALITY = 80;
const RATIOS = [
  { key: '3x4', role: 'hero', r: 3 / 4, widths: [400, 800, 1200] },
  { key: '1x1', role: 'square', r: 1, widths: [1200] },
  { key: '4x3', role: 'landscape', r: 4 / 3, widths: [1200] },
  { key: '16x9', role: 'wide', r: 16 / 9, widths: [1200] },
];

const config = JSON.parse(readFileSync(join(ROOT, 'scripts/doctor-photos.config.json'), 'utf8'));
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
mkdirSync(OUT, { recursive: true });

function crop(W, H, r) {
  if (W / H > r) {
    const w = Math.round(H * r);
    return { left: Math.round((W - w) / 2), top: 0, width: w, height: H };
  }
  const h = Math.round(W / r);
  // Обличчя в портреті – біля 30% висоти кадру: ставимо цю точку в центр похідної, щоб голова не обрізалась.
  const top = Math.min(Math.max(Math.round(H * 0.3 - h / 2), 0), H - h);
  return { left: 0, top, width: W, height: h };
}

for (const d of config.doctors) {
  const master = ['jpg', 'jpeg', 'png', 'webp'].map((e) => join(SRC, `${d.slug}-master.${e}`)).find(existsSync);
  if (!master) { console.warn(`⚠ ${d.slug}: немає вихідника в assets-src/doctors/`); continue; }
  const { width: W, height: H } = await sharp(master).metadata();
  if (W < 1200) console.warn(`⚠ ${d.slug}: вихідник ${W}×${H} – менше 1200 px по ширині, похідні лише до ${W} px (норма: ≥1800×2400)`);
  const entry = { master: `${W}x${H}`, version: d.version };
  for (const ratio of RATIOS) {
    const c = crop(W, H, ratio.r);
    // Стандартні ширини ≤ кадру; якщо кадр менший за найбільшу стандартну – додаємо його натуральну ширину
    // (найчіткіший доступний варіант для desktop і DPR 2), без збільшення.
    let widths = ratio.widths.filter((w) => w <= c.width);
    if (c.width < Math.max(...ratio.widths) && !widths.includes(c.width)) widths.push(c.width);
    const files = [];
    for (const w of widths) {
      const h = Math.round(w / ratio.r);
      const name = `${d.slug}-${d.specialty}-${d.version}-${ratio.key}-${w}.webp`;
      const out = join(OUT, name);
      if (existsSync(out)) {
        console.log(`= ${name} (є, не перезаписую)`);
      } else {
        await sharp(master).extract(c).resize(w, h).webp({ quality: QUALITY }).toFile(out);
        console.log(`+ ${name}`);
      }
      files.push({ src: `${URL_BASE}/${name}`, width: w, height: h });
    }
    entry[ratio.role] = ratio.role === 'hero' ? files : files[files.length - 1];
  }
  manifest[d.slug] = entry;
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest: lib/doctors/photos.json (${Object.keys(manifest).length})`);

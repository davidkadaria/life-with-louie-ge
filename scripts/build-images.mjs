/**
 * Build-time image generator.
 *
 * Reads the single HQ episode masters (media/masters/s01e<NN>.jpg, 4:3) and
 * emits the responsive poster set into public/posters/<base>/<variant>.<fmt>.
 * Wide/portrait variants are smart-cropped (sharp "attention" strategy) so the
 * subject stays framed. Runs on `prebuild` (and `predev`); skips bases already
 * generated unless FORCE=1.
 *
 *   node scripts/build-images.mjs        # incremental
 *   FORCE=1 node scripts/build-images.mjs
 */
import { fileURLToPath } from "node:url";
import { dirname, join, basename } from "node:path";
import { readdirSync, mkdirSync, existsSync } from "node:fs";
import sharp from "sharp";
import { POSTER_VARIANTS } from "./poster-variants.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MASTERS = join(__dirname, "..", "media", "masters");
const OUT = join(__dirname, "..", "public", "posters");
const FORCE = process.env.FORCE === "1";

const SRC_RATIO = 4 / 3;
const QUALITY = { avif: { quality: 52, effort: 4 }, webp: { quality: 80 }, jpg: { quality: 82, mozjpeg: true, progressive: true } };

async function emit(input, base, name, spec) {
  const targetRatio = spec.w / spec.h;
  // Only wide/portrait crops need a smart position; equal-ratio just downsizes.
  const position =
    Math.abs(targetRatio - SRC_RATIO) < 0.001 ? "centre" : sharp.strategy.attention;

  for (const fmt of spec.formats) {
    const out = join(OUT, base, `${name}.${fmt}`);
    let pipe = sharp(input).resize(spec.w, spec.h, { fit: "cover", position });
    if (fmt === "avif") pipe = pipe.avif(QUALITY.avif);
    else if (fmt === "webp") pipe = pipe.webp(QUALITY.webp);
    else pipe = pipe.jpeg(QUALITY.jpg);
    await pipe.toFile(out);
  }
}

// The home hero key-art (media/hero.png) — its own portrait responsive set.
const HERO_SRC = join(__dirname, "..", "media", "hero.png");
const HERO_OUT = join(__dirname, "..", "public", "hero");
const HERO_WIDTHS = [480, 760, 1000];

async function buildHero() {
  if (!existsSync(HERO_SRC)) return;
  if (!FORCE && existsSync(HERO_OUT)) {
    console.log("[build-images] hero — skipped (exists)");
    return;
  }
  mkdirSync(HERO_OUT, { recursive: true });
  for (const w of HERO_WIDTHS) {
    for (const fmt of ["avif", "webp", "jpg"]) {
      let pipe = sharp(HERO_SRC).resize(w);
      if (fmt === "avif") pipe = pipe.avif(QUALITY.avif);
      else if (fmt === "webp") pipe = pipe.webp(QUALITY.webp);
      else pipe = pipe.jpeg(QUALITY.jpg);
      await pipe.toFile(join(HERO_OUT, `hero-${w}.${fmt}`));
    }
  }
  console.log(`[build-images] hero -> ${HERO_WIDTHS.length}x3 variants`);
}

async function main() {
  if (!existsSync(MASTERS)) {
    console.error(`[build-images] masters dir not found: ${MASTERS}`);
    process.exit(1);
  }
  await buildHero();
  const masters = readdirSync(MASTERS).filter((f) => /\.jpe?g$/i.test(f)).sort();
  if (masters.length === 0) {
    console.error("[build-images] no master images found");
    process.exit(1);
  }

  let built = 0;
  let skipped = 0;
  for (const file of masters) {
    const base = basename(file).replace(/\.jpe?g$/i, "");
    const dir = join(OUT, base);
    if (!FORCE && existsSync(dir)) {
      skipped++;
      continue;
    }
    mkdirSync(dir, { recursive: true });
    const input = join(MASTERS, file);
    for (const [name, spec] of Object.entries(POSTER_VARIANTS)) {
      await emit(input, base, name, spec);
    }
    built++;
    console.log(`[build-images] ${base} -> ${Object.keys(POSTER_VARIANTS).length} variants`);
  }
  console.log(`[build-images] done — built ${built}, skipped ${skipped} (FORCE=1 to rebuild all)`);
}

main().catch((err) => {
  console.error("[build-images] failed:", err);
  process.exit(1);
});

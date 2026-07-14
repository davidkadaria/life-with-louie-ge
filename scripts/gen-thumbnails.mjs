// Generate scrubber-preview thumbnails (sprite sheet + WebVTT) per episode.
//
// LOCAL dev tool — needs ffmpeg/ffprobe and the local restored masters. NOT part
// of the Vercel build (ffmpeg isn't available there); the output under
// public/thumbnails/ is committed to the repo and served statically.
//
//   node scripts/gen-thumbnails.mjs
//
// Env overrides:
//   FFMPEG, FFPROBE   ffmpeg/ffprobe binaries (default: ../.tools/ffmpeg, else PATH)
//   MASTERS_DIR       folder of restored masters (default: "../Season 1 [Restored 1280x960]")
//   INTERVAL          seconds between thumbnails (default: 10)

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const REPO = resolve(ROOT, "..");

const bundled = resolve(REPO, ".tools");
const FFMPEG = process.env.FFMPEG || (existsSync(join(bundled, "ffmpeg")) ? join(bundled, "ffmpeg") : "ffmpeg");
const FFPROBE = process.env.FFPROBE || (existsSync(join(bundled, "ffprobe")) ? join(bundled, "ffprobe") : "ffprobe");
// Optional single-folder override; otherwise each episode's season folder is
// resolved from its season_slug ("se-02" -> "Season 2 [Restored 1280x960]").
const MASTERS_OVERRIDE = process.env.MASTERS_DIR ? resolve(REPO, process.env.MASTERS_DIR) : null;

const INTERVAL = Number(process.env.INTERVAL || 10);
const COLS = 10;
const TW = 160, TH = 120; // 4:3 thumb (masters are 4:3)

const data = JSON.parse(
  execFileSync("node", ["-e", "process.stdout.write(require('fs').readFileSync('data/episodes.json','utf8'))"], { cwd: ROOT })
);
// Multi-season shape ({ seasons: [{ episodes }] }); fall back to legacy flat { episodes }.
const episodes = data.seasons
  ? data.seasons.flatMap((s) => s.episodes)
  : data.episodes;

const pad = (n) => String(n).padStart(2, "0");
const ts = (s) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  const sec = (s % 60).toFixed(3).padStart(6, "0");
  return `${pad(h)}:${pad(m)}:${sec}`;
};

function mastersDir(ep) {
  if (MASTERS_OVERRIDE) return MASTERS_OVERRIDE;
  const n = Number(ep.season_slug.replace("se-", ""));
  return resolve(REPO, `Season ${n} [Restored 1280x960]`);
}

function findMaster(ep) {
  const sea = ep.season_slug.replace("se-", "");
  const tag = `S${sea}E${pad(ep.num)}`;
  const dir = mastersDir(ep);
  if (!existsSync(dir)) return null;
  const hit = readdirSync(dir).find(
    (f) => /\.(mp4|mkv|avi)$/i.test(f) && f.toUpperCase().includes(tag)
  );
  return hit ? join(dir, hit) : null;
}

const FORCE = process.env.FORCE === "1";

let ok = 0;
for (const ep of episodes) {
  const outDir = join(ROOT, "public", "thumbnails", ep.poster);
  if (!FORCE && existsSync(join(outDir, "sprite.jpg")) && existsSync(join(outDir, "thumbnails.vtt"))) {
    console.log(`· ${ep.poster}: exists — skipped (FORCE=1 to rebuild)`);
    continue;
  }

  const master = findMaster(ep);
  if (!master) { console.warn(`! no master for ep ${ep.num} (${ep.poster}) — skipped`); continue; }

  const dur = Number(execFileSync(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", master]).toString().trim());
  const tmp = join(outDir, "_frames");
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });

  // 1) extract one frame per INTERVAL seconds
  execFileSync(FFMPEG, ["-y", "-v", "error", "-i", master, "-vf", `fps=1/${INTERVAL},scale=${TW}:${TH}`, "-q:v", "4", join(tmp, "%04d.jpg")]);
  const frames = readdirSync(tmp).filter((f) => f.endsWith(".jpg")).sort();
  const N = frames.length;
  const ROWS = Math.ceil(N / COLS);

  // 2) tile into a single sprite sheet
  execFileSync(FFMPEG, ["-y", "-v", "error", "-i", join(tmp, "%04d.jpg"), "-frames:v", "1", "-vf", `tile=${COLS}x${ROWS}`, "-q:v", "5", join(outDir, "sprite.jpg")]);
  rmSync(tmp, { recursive: true, force: true });

  // 3) write the WebVTT (absolute image URLs so they resolve from any page)
  let vtt = "WEBVTT\n\n";
  for (let i = 0; i < N; i++) {
    const start = i * INTERVAL;
    const end = Math.min((i + 1) * INTERVAL, dur);
    const x = (i % COLS) * TW, y = Math.floor(i / COLS) * TH;
    vtt += `${ts(start)} --> ${ts(end)}\n/thumbnails/${ep.poster}/sprite.jpg#xywh=${x},${y},${TW},${TH}\n\n`;
  }
  writeFileSync(join(outDir, "thumbnails.vtt"), vtt);
  console.log(`✓ ${ep.poster}: ${N} thumbs (${COLS}x${ROWS} sprite), ${Math.round(dur)}s`);
  ok++;
}
console.log(`\nDone: ${ok}/${episodes.length} episodes.`);

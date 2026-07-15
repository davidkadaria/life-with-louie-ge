# Life with Louie - Georgian Dub · ლუი ანდერსონი

A streaming site for the Georgian dub of *Life with Louie* (Seasons 1-3). The Georgian audio was
synced to a high-quality English source and lightly restored; the site presents each episode with
a clean player, resume-where-you-left-off, hover-scrubbing previews, and a bilingual (KA/EN),
light/dark interface.

It's a static site built with Next.js and exported to plain HTML/CSS/JS - no server runtime. Video
is streamed directly from the [Internet Archive](https://archive.org). Only episodes that are
published on the Archive are listed, so gaps in a season (missing dubs) are shown as gaps.

> **Fan / preservation project - not affiliated with or endorsed by the rights holders.**
> *Life with Louie*, its characters, artwork, and audio are the property of their respective
> owners. This repository contains **only the website's source code**, which is what the
> license below covers. It does not grant any rights to the show itself. If you represent a
> rights holder and want something removed, please open an issue.

## Tech stack

- **Next.js 16** (App Router, `output: 'export'` - fully static) + **React 19** + **TypeScript**
- **[Vidstack](https://vidstack.io)** player (`@vidstack/react`), loaded client-side, with a
  Georgian UI, ±10s seek buttons, and hover-scrubbing thumbnail previews
- Hand-written CSS (no framework): a small global foundation + one co-located `.css` per
  component, PostCSS with `postcss-preset-env`, mobile-first Bootstrap breakpoints
- Self-hosted fonts via `next/font/local`: **ALK Rounded Mtav Med** (display) + **FiraGO** (body,
  bilingual Georgian + Latin)
- Responsive poster images (AVIF/WebP/JPEG) generated at build time with **sharp**
- Progress/resume and player preferences persisted in `localStorage`
- SEO: per-page canonical/OG/Twitter metadata, `TVSeries` / `VideoObject` / `BreadcrumbList`
  JSON-LD, `sitemap.xml`, `robots.txt`, a web app manifest, and a light/dark `theme-color`
- Optional **Google Analytics** (gtag) - enabled only when `NEXT_PUBLIC_GA_ID` is set

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000  (regenerates poster variants first)
```

Build a static export:

```bash
npm run build        # output in ./out - deploy to any static host
```

`npm run images` regenerates the responsive poster/hero variants on their own (also runs
automatically on `predev` / `prebuild`).

### Environment variables

| Variable            | Purpose                                                            |
| ------------------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_GA_ID` | Google Analytics measurement ID (e.g. `G-XXXXXXXXXX`). Optional - analytics stays off when unset. |

See `.env.example`.

## Project layout

```
app/                  App Router: layout, home page, per-episode route, sitemap/robots/manifest, icons, fonts
  [season]/[episode]  Per-episode watch page (static params -> /se-01/ep-01/)
components/           UI components, each with a co-located .css (Player, Hero, EpisodeGrid, ShareButtons, …)
lib/                  episodes / posters / seo / mediaStorage / playerI18n / fonts helpers
data/episodes.json    Series + season catalogue (IA identifiers, titles KA/EN, runtimes, poster keys)
media/                Committed source assets: one poster master per episode + hero image
public/thumbnails/    Committed scrubber sprites + WebVTT (Vercel can't run ffmpeg), see below
scripts/              build-images.mjs (sharp poster/hero variants) + gen-thumbnails.mjs (scrubber sprites)
styles/               Global CSS foundation (base / elements / objects / utilities)
```

## How it works

- **Video** is a native `<video>` (via Vidstack) pointing at
  `https://archive.org/download/<identifier>/<file>.mp4`. Identifiers and URLs live in
  `data/episodes.json`. No iframe; HTTP range seeking works.
- **Data** - `data/episodes.json` is a series with a `seasons[]` array; `lib/episodes.ts` flattens
  it and attaches each episode's season. Resume state and player prefs are written to
  `localStorage` through a custom Vidstack `MediaStorage` (`lib/mediaStorage.ts`), the same store
  the cards and "continue watching" button read.
- **Posters** - one high-resolution master per episode lives in `media/masters/`. At build time
  `scripts/build-images.mjs` derives AVIF/WebP/JPEG variants into `public/posters/` (gitignored,
  regenerated on every build). Components use a `<picture>` for format fallback + art direction.
- **Thumbnails** - `scripts/gen-thumbnails.mjs` is a local dev tool (needs ffmpeg) that builds the
  hover-scrubbing sprite + WebVTT per episode into `public/thumbnails/` (committed, since the host
  can't run ffmpeg). Rerun it after adding episodes: `node scripts/gen-thumbnails.mjs`.
- **Routing** - episodes are static-generated at `/<season>/<episode>/` (e.g. `/se-01/ep-01/`),
  each with its own metadata, Open Graph tags, and structured data.

## Deployment

Any static host works (the export is plain files in `out/`). Deployed to Vercel at
[www.lifewithlouie.ge](https://www.lifewithlouie.ge). The canonical site URL lives in
`data/episodes.json` (`site_url`) and feeds metadata, canonical tags, the sitemap, JSON-LD, and
share links - keep it pointed at the live domain.

## License

Source code is licensed under the **[PolyForm Noncommercial License 1.0.0](./LICENSE)** - free to
use, modify, and share for any **noncommercial** purpose. See [`LICENSE`](./LICENSE) for the full
terms. The license applies to the code only, not to the show's content (see the note above).

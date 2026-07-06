# Life with Louie — Georgian Dub · ლუი ანდერსონი

A small streaming site for the Georgian dub of *Life with Louie*, Season 1. The Georgian
audio was synced to a high-quality English source and lightly restored; the site presents the
episodes with a clean player, resume-where-you-left-off, and a bilingual (KA/EN) interface.

It's a static site built with Next.js and exported to plain HTML/CSS/JS — no server runtime.
Video is streamed directly from the [Internet Archive](https://archive.org).

> **Fan / preservation project — not affiliated with or endorsed by the rights holders.**
> *Life with Louie*, its characters, artwork, and audio are the property of their respective
> owners. This repository contains **only the website's source code**, which is what the
> license below covers. It does not grant any rights to the show itself. If you represent a
> rights holder and want something removed, please open an issue.

## Tech stack

- **Next.js 16** (App Router, `output: 'export'` — fully static) + **React 19** + **TypeScript**
- **[Vidstack](https://vidstack.io)** player (`@vidstack/react`), loaded client-side
- Hand-written CSS (no framework): a small global foundation + one co-located `.css` per
  component, PostCSS with `postcss-preset-env`, mobile-first Bootstrap breakpoints
- Self-hosted fonts via `next/font/local`: **ALK Rounded Mtav Med** (display) + **FiraGO** (body,
  bilingual Georgian + Latin)
- Responsive poster images generated at build time with **sharp**
- Progress/resume and player preferences persisted in `localStorage`

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000  (regenerates poster variants first)
```

Build a static export:

```bash
npm run build        # output in ./out — deploy to any static host
```

`npm run images` regenerates the responsive poster/hero variants on their own (also runs
automatically on `predev` / `prebuild`).

## Project layout

```
app/                  App Router: layout, home page, per-episode route, sitemap/robots, icons, fonts
  [season]/[episode]  Per-episode watch page (static params -> /se-01/ep-01/)
components/           UI components, each with a co-located .css (Player, Hero, EpisodeGrid, …)
lib/                  episodes / posters / seo / progress / fonts helpers
data/episodes.json    Episode catalogue (IA identifiers, titles KA/EN, runtimes, poster keys)
media/                Committed source assets: one poster master per episode + hero image
scripts/              build-images.mjs (sharp) generates public/posters + public/hero variants
styles/               Global CSS foundation (base / elements / objects / utilities)
```

## How it works

- **Video** is a native `<video>` (via Vidstack) pointing at
  `https://archive.org/download/<identifier>/<file>.mp4`. Identifiers and URLs live in
  `data/episodes.json`. No iframe; HTTP range seeking works.
- **Posters** — one high-resolution master per episode lives in `media/masters/`. At build time
  `scripts/build-images.mjs` derives AVIF/WebP/JPEG variants into `public/posters/` (gitignored,
  regenerated on every build).
- **Routing** — episodes are static-generated at `/<season>/<episode>/` (e.g. `/se-01/ep-01/`),
  each with its own metadata, Open Graph tags, and `VideoObject` JSON-LD.

## Deployment

Any static host works (the export is plain files in `out/`). Set the canonical site URL in
`data/episodes.json` (`site_url`) before building so metadata, sitemap, and JSON-LD use the real
domain.

## License

Source code is licensed under the **[PolyForm Noncommercial License 1.0.0](./LICENSE)** — free to
use, modify, and share for any **noncommercial** purpose. See [`LICENSE`](./LICENSE) for the full
terms. The license applies to the code only, not to the show's content (see the note above).

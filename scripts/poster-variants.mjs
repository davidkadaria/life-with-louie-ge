/**
 * Poster variant catalogue (build-time). Keep in sync with lib/posters.ts.
 * Aspect ratios narrower/wider than the 4:3 master are smart-cropped.
 */
export const POSTER_VARIANTS = {
  thumb: { w: 480, h: 360, formats: ["avif", "webp", "jpg"] },
  card: { w: 800, h: 600, formats: ["avif", "webp", "jpg"] },
  still: { w: 1600, h: 1200, formats: ["avif", "webp", "jpg"] },
  portrait: { w: 800, h: 1200, formats: ["avif", "webp", "jpg"] },
  og: { w: 1200, h: 630, formats: ["jpg"] },
  twitter: { w: 1200, h: 675, formats: ["jpg"] },
};

/**
 * Poster variant catalogue - the single source of truth for the responsive
 * image set derived from each episode master.
 *
 * IMPORTANT: keep this in sync with scripts/poster-variants.mjs, which the
 * build-time generator (scripts/build-images.mjs) reads to produce the files.
 */
export type PosterVariant =
  | "thumb"
  | "card"
  | "still"
  | "portrait"
  | "og"
  | "twitter";

export interface VariantSpec {
  w: number;
  h: number;
  formats: ("avif" | "webp" | "jpg")[];
}

export const POSTER_VARIANTS: Record<PosterVariant, VariantSpec> = {
  thumb: { w: 480, h: 360, formats: ["avif", "webp", "jpg"] },
  card: { w: 800, h: 600, formats: ["avif", "webp", "jpg"] },
  still: { w: 1600, h: 1200, formats: ["avif", "webp", "jpg"] },
  portrait: { w: 800, h: 1200, formats: ["avif", "webp", "jpg"] },
  og: { w: 1200, h: 630, formats: ["jpg"] },
  twitter: { w: 1200, h: 675, formats: ["jpg"] },
};

export function posterPath(
  base: string,
  variant: PosterVariant,
  format: "avif" | "webp" | "jpg"
): string {
  return `/posters/${base}/${variant}.${format}`;
}

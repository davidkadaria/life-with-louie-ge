import { POSTER_VARIANTS, posterPath, type PosterVariant } from "@/lib/posters";

interface PosterProps {
  base: string;
  variant: PosterVariant;
  alt: string;
  /** Applied to the <picture> wrapper (e.g. positioning classes). */
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * Responsive <picture> built from the pre-generated poster variants
 * (avif -> webp -> jpg fallback). Positioning classes go on the <picture>;
 * the inner <img> shows the whole frame (contain). Intrinsic width/height
 * prevent layout shift.
 */
export function Poster({
  base,
  variant,
  alt,
  className,
  sizes,
  priority = false,
}: PosterProps) {
  const spec = POSTER_VARIANTS[variant];
  const has = (f: "avif" | "webp" | "jpg") => spec.formats.includes(f);

  return (
    <picture className={className}>
      {has("avif") && (
        <source
          srcSet={posterPath(base, variant, "avif")}
          type="image/avif"
          sizes={sizes}
        />
      )}
      {has("webp") && (
        <source
          srcSet={posterPath(base, variant, "webp")}
          type="image/webp"
          sizes={sizes}
        />
      )}
      <img
        className="c-poster__img"
        src={posterPath(base, variant, "jpg")}
        width={spec.w}
        height={spec.h}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
      />
    </picture>
  );
}

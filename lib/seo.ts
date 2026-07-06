import type { Episode, SeriesData } from "@/lib/episodes";
import { posterPath } from "@/lib/posters";

/** ISO 8601 duration, e.g. 1223s -> "PT20M23S". */
export function isoDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `PT${m}M${s}S`;
}

/** schema.org VideoObject for an episode page (rich results + video SEO). */
export function videoJsonLd(ep: Episode, series: SeriesData) {
  const url = `${series.site_url}/${ep.season_slug}/${ep.episode_slug}/`;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `${series.series} — S0${series.season}E${String(ep.num).padStart(2, "0")} — ${ep.title_en}`,
    alternateName: ep.title_ka,
    description: series.note_en,
    thumbnailUrl: [`${series.site_url}${posterPath(ep.poster, "og", "jpg")}`],
    uploadDate: "2026-07-01",
    duration: isoDuration(ep.runtime),
    contentUrl: ep.video,
    embedUrl: url,
    inLanguage: "ka",
    isFamilyFriendly: true,
    partOfSeries: {
      "@type": "TVSeries",
      name: series.series,
      alternateName: series.series_ka,
    },
    partOfSeason: { "@type": "TVSeason", seasonNumber: series.season },
    episodeNumber: ep.num,
  };
}

import type { Episode, SeriesData } from "@/lib/episodes";
import { posterPath } from "@/lib/posters";

export const SITE_NAME = "Life with Louie";
export const SITE_TITLE = "Life with Louie - ლუი ანდერსონი ქართულად";
/** The project's YouTube channel (second home of every episode). */
export const YOUTUBE_CHANNEL = "https://www.youtube.com/@donquixote-ge";

/**
 * Open Graph fields every page shares. Next.js replaces (does not deep-merge)
 * `openGraph` when a page sets its own, so pages spread this in explicitly.
 */
export const baseOpenGraph = {
  siteName: SITE_NAME,
  locale: "ka_GE",
} as const;

export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

/** Meta description for an episode page - kept short (~150 chars). */
export function episodeDescription(ep: Episode): string {
  return `${ep.title_ka} (${ep.title_en}) - ლუი ანდერსონი, სეზონი ${ep.season}, სერია ${ep.num}. უყურე ონლაინ, ქართულად.`;
}

/** Alt text for an episode's share image / poster. */
export function episodeImageAlt(ep: Episode): string {
  return `კადრი ეპიზოდიდან „${ep.title_ka}“ - ლუი ანდერსონი, სეზონი ${ep.season}, სერია ${ep.num}`;
}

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
    name: `${ep.title_ka} - ${ep.title_en} - ${series.series} S0${ep.season}E${String(ep.num).padStart(2, "0")}`,
    alternateName: ep.title_en,
    description: episodeDescription(ep),
    url,
    thumbnailUrl: [
      `${series.site_url}${posterPath(ep.poster, "og", "jpg")}`,
      `${series.site_url}${posterPath(ep.poster, "still", "jpg")}`,
    ],
    uploadDate: "2026-07-01",
    duration: isoDuration(ep.runtime),
    contentUrl: ep.video,
    // The embeddable player is the YouTube one; fall back to the page itself.
    embedUrl: ep.youtube ? youtubeEmbedUrl(ep.youtube) : url,
    ...(ep.youtube && { sameAs: [youtubeWatchUrl(ep.youtube)] }),
    inLanguage: "ka",
    isFamilyFriendly: true,
    partOfSeries: {
      "@type": "TVSeries",
      name: series.series,
      alternateName: series.series_ka,
    },
    partOfSeason: { "@type": "TVSeason", seasonNumber: ep.season },
    episodeNumber: ep.num,
  };
}

/**
 * schema.org WebSite + Organization for the homepage: names the site for
 * search results and ties it to the YouTube channel.
 */
export function siteJsonLd(series: SeriesData) {
  const home = `${series.site_url}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        url: home,
        name: SITE_NAME,
        alternateName: series.series_ka,
        description: series.note_ka,
        inLanguage: "ka",
        publisher: { "@id": `${home}#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${home}#organization`,
        name: SITE_NAME,
        url: home,
        logo: `${series.site_url}/icon-512.png`,
        sameAs: [YOUTUBE_CHANNEL],
      },
    ],
  };
}

/** schema.org TVSeries for the homepage - the top-level entity for the whole site. */
export function seriesJsonLd(series: SeriesData) {
  const firstPoster = series.seasons[0]?.episodes[0]?.poster;
  return {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: series.series,
    alternateName: series.series_ka,
    url: `${series.site_url}/`,
    description: series.note_en,
    inLanguage: "ka",
    genre: ["Animation", "Comedy", "Family"],
    numberOfSeasons: series.seasons.length,
    numberOfEpisodes: series.seasons.reduce(
      (n, s) => n + s.episodes.length,
      0
    ),
    ...(firstPoster && {
      image: [`${series.site_url}${posterPath(firstPoster, "og", "jpg")}`],
    }),
    containsSeason: series.seasons.map((s) => ({
      "@type": "TVSeason",
      seasonNumber: s.season,
      numberOfEpisodes: s.episodes.length,
      name: `${series.series} - Season ${s.season}`,
    })),
  };
}

/** schema.org BreadcrumbList for an episode page (Home > Season N > Episode). */
export function breadcrumbJsonLd(ep: Episode, series: SeriesData) {
  const seasonAnchor = `se-${String(ep.season).padStart(2, "0")}`;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "მთავარი",
        item: `${series.site_url}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: `სეზონი ${ep.season}`,
        item: `${series.site_url}/#${seasonAnchor}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: ep.title_ka,
      },
    ],
  };
}

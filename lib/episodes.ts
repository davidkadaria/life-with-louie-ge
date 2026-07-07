import data from "@/data/episodes.json";

export interface Episode {
  num: number;
  season_slug: string;
  episode_slug: string;
  ia_id: string;
  title_en: string;
  title_ka: string;
  runtime: number;
  runtime_label: string;
  video: string;
  archive_page: string;
  poster: string; // master base name, e.g. "s01e01"
}

export interface SeriesData {
  series: string;
  series_ka: string;
  season: number;
  year_label: string;
  site_url: string;
  note_en: string;
  note_ka: string;
  episodes: Episode[];
}

const series = data as SeriesData;

export function getSeries(): SeriesData {
  return series;
}

export function getEpisodes(): Episode[] {
  return series.episodes;
}

export function getEpisode(
  seasonSlug: string,
  episodeSlug: string
): Episode | undefined {
  return series.episodes.find(
    (e) => e.season_slug === seasonSlug && e.episode_slug === episodeSlug
  );
}

/** Chronological neighbours for prev / next navigation. */
export function getNeighbours(ep: Episode): {
  prev?: Episode;
  next?: Episode;
} {
  const list = series.episodes;
  const i = list.findIndex((e) => e.num === ep.num);
  return { prev: list[i - 1], next: list[i + 1] };
}

export function episodeHref(ep: Episode): string {
  return `/${ep.season_slug}/${ep.episode_slug}/`;
}

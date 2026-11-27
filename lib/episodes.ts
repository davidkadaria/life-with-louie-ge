import data from "@/data/episodes.json";

export interface Episode {
  num: number;
  season: number; // attached from the containing season (not in the JSON)
  season_slug: string;
  episode_slug: string;
  ia_id: string;
  title_en: string;
  title_ka: string;
  runtime: number;
  runtime_label: string;
  video: string;
  archive_page: string;
  youtube?: string; // YouTube video id (alternative source)
  poster: string; // master base name, e.g. "s01e01"
}

export interface Season {
  season: number;
  year_label: string;
  episodes: Episode[];
}

export interface SeriesData {
  series: string;
  series_ka: string;
  year_label: string; // overall span across all seasons
  site_url: string;
  note_en: string;
  note_ka: string;
  seasons: Season[];
}

/** Raw JSON shape - episodes carry no `season` field; we attach it here. */
interface RawSeason {
  season: number;
  year_label: string;
  episodes: Omit<Episode, "season">[];
}
interface RawSeries extends Omit<SeriesData, "seasons"> {
  seasons: RawSeason[];
}

const raw = data as RawSeries;

const seasons: Season[] = raw.seasons.map((s) => ({
  season: s.season,
  year_label: s.year_label,
  episodes: s.episodes.map((e) => ({ ...e, season: s.season })),
}));

// Flat, chronological (season then episode) - the canonical ordering.
const flat: Episode[] = seasons.flatMap((s) => s.episodes);

const series: SeriesData = { ...raw, seasons };

export function getSeries(): SeriesData {
  return series;
}

export function getSeasons(): Season[] {
  return seasons;
}

export function getSeason(seasonNum: number): Season | undefined {
  return seasons.find((s) => s.season === seasonNum);
}

/** Every episode across all seasons, in chronological order. */
export function getEpisodes(): Episode[] {
  return flat;
}

export function getEpisode(
  seasonSlug: string,
  episodeSlug: string
): Episode | undefined {
  return flat.find(
    (e) => e.season_slug === seasonSlug && e.episode_slug === episodeSlug
  );
}

/** Chronological neighbours for prev / next navigation, across season borders. */
export function getNeighbours(ep: Episode): {
  prev?: Episode;
  next?: Episode;
} {
  const i = flat.findIndex(
    (e) => e.season_slug === ep.season_slug && e.episode_slug === ep.episode_slug
  );
  return { prev: flat[i - 1], next: flat[i + 1] };
}

export function episodeHref(ep: Episode): string {
  return `/${ep.season_slug}/${ep.episode_slug}/`;
}

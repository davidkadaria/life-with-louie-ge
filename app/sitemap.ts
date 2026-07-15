import type { MetadataRoute } from "next";
import { getSeries, getEpisodes, episodeHref } from "@/lib/episodes";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { site_url } = getSeries();
  // Baked at build time; a fresh deploy (e.g. new episodes) refreshes it.
  const lastModified = new Date();
  const home: MetadataRoute.Sitemap = [
    { url: `${site_url}/`, lastModified, changeFrequency: "weekly", priority: 1 },
  ];
  const episodes: MetadataRoute.Sitemap = getEpisodes().map((e) => ({
    url: `${site_url}${episodeHref(e)}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  return [...home, ...episodes];
}

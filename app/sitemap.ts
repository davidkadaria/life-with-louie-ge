import type { MetadataRoute } from "next";
import { getSeries, getEpisodes, episodeHref } from "@/lib/episodes";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { site_url } = getSeries();
  const home: MetadataRoute.Sitemap = [
    { url: `${site_url}/`, changeFrequency: "weekly", priority: 1 },
  ];
  const episodes: MetadataRoute.Sitemap = getEpisodes().map((e) => ({
    url: `${site_url}${episodeHref(e)}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  return [...home, ...episodes];
}

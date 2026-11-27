import type { MetadataRoute } from "next";
import { getSeries, getEpisodes, episodeHref } from "@/lib/episodes";
import { posterPath } from "@/lib/posters";
import { episodeDescription, youtubeEmbedUrl } from "@/lib/seo";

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
    // Video sitemap entry - lets Google index the episode as a video.
    videos: [
      {
        title: `${e.title_ka} - ${e.title_en}`,
        description: episodeDescription(e),
        thumbnail_loc: `${site_url}${posterPath(e.poster, "og", "jpg")}`,
        content_loc: e.video,
        ...(e.youtube && { player_loc: youtubeEmbedUrl(e.youtube) }),
        duration: e.runtime,
        family_friendly: "yes",
      },
    ],
  }));
  return [...home, ...episodes];
}

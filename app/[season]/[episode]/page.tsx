import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WatchStage } from "@/components/WatchStage";
import { EpisodeGrid } from "@/components/EpisodeGrid";
import { ProgressBars } from "@/components/ProgressBars";
import {
  getSeries,
  getEpisodes,
  getEpisode,
  getNeighbours,
} from "@/lib/episodes";
import { posterPath } from "@/lib/posters";
import { videoJsonLd } from "@/lib/seo";

const series = getSeries();

type Params = { season: string; episode: string };

export function generateStaticParams(): Params[] {
  return getEpisodes().map((e) => ({
    season: e.season_slug,
    episode: e.episode_slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { season, episode } = await params;
  const ep = getEpisode(season, episode);
  if (!ep) return {};

  const canonical = `/${ep.season_slug}/${ep.episode_slug}/`;
  const title = `S0${series.season}E${String(ep.num).padStart(2, "0")} — ${ep.title_ka}`;
  const description = `${ep.title_ka} · ${ep.title_en} — Life with Louie (ლუი ანდერსონი), სეზონი ${series.season}, ეპიზოდი ${ep.num}. ${series.note_ka}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "video.episode",
      title,
      description,
      url: canonical,
      images: [posterPath(ep.poster, "og", "jpg")],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [posterPath(ep.poster, "twitter", "jpg")],
    },
  };
}

export default async function EpisodePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { season, episode } = await params;
  const ep = getEpisode(season, episode);
  if (!ep) notFound();

  const { prev, next } = getNeighbours(ep);
  const jsonLd = videoJsonLd(ep, series);

  return (
    <div className="o-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <WatchStage ep={ep} series={series} prev={prev} next={next} />

      <section id="episodes">
        <div className="c-section-head">
          <h2 className="c-section-head__title">
            სეზონი {series.season}{" "}
            <span className="u-text-muted">
              · {series.episodes.length} ეპიზოდი
            </span>
          </h2>
        </div>
        <ProgressBars />
        <EpisodeGrid
          episodes={series.episodes}
          priorityCount={0}
          currentNum={ep.num}
        />
      </section>
    </div>
  );
}

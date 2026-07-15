import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { WatchStage } from "@/components/WatchStage";
import { EpisodeStrip } from "@/components/EpisodeStrip";
import { ProgressBars } from "@/components/ProgressBars";
import {
  getSeries,
  getSeason,
  getEpisodes,
  getEpisode,
  getNeighbours,
} from "@/lib/episodes";
import { posterPath } from "@/lib/posters";
import { videoJsonLd, breadcrumbJsonLd } from "@/lib/seo";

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
  // Georgian first, then the English mirror. `absolute` bypasses the layout's
  // "%s · Life with Louie" template since the show name is already included.
  const titleGe = `სეზონი ${ep.season}, სერია ${ep.num} - ${ep.title_ka} - ლუი ანდერსონი`;
  const pageTitle = `${titleGe} | Season ${ep.season}, Episode ${ep.num} - ${ep.title_en} - Life with Louie`;
  const description = `${ep.title_ka} · ${ep.title_en} - Life with Louie (ლუი ანდერსონი), სეზონი ${ep.season}, ეპიზოდი ${ep.num}. ${series.note_ka}`;

  return {
    title: { absolute: pageTitle },
    description,
    alternates: { canonical },
    openGraph: {
      type: "video.episode",
      title: titleGe,
      description,
      url: canonical,
      images: [posterPath(ep.poster, "og", "jpg")],
    },
    twitter: {
      card: "summary_large_image",
      title: titleGe,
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
  const crumbs = breadcrumbJsonLd(ep, series);
  const shareUrl = `${series.site_url}/${ep.season_slug}/${ep.episode_slug}/`;

  return (
    <div className="o-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(crumbs).replace(/</g, "\\u003c"),
        }}
      />

      <WatchStage ep={ep} shareUrl={shareUrl} prev={prev} next={next} />

      <section id="episodes">
        <div className="c-section-head">
          <h2 className="c-section-head__title">
            სეზონი {ep.season}{" "}
            <span className="u-text-muted">· ეპიზოდები</span>
          </h2>
          <Link href="/#episodes" className="c-section-head__meta">
            ყველა სეზონი →
          </Link>
        </div>
        <ProgressBars />
        <EpisodeStrip
          episodes={getSeason(ep.season)?.episodes ?? []}
          currentNum={ep.num}
        />
      </section>
    </div>
  );
}

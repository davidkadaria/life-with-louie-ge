import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { preconnect, prefetchDNS } from "react-dom";

import { WatchStage } from "@/components/WatchStage";
import { EpisodeStrip } from "@/components/EpisodeStrip";
import { ProgressBars } from "@/components/ProgressBars";
import {
  getSeries,
  getSeason,
  getEpisodes,
  getEpisode,
  getNeighbours,
  episodeHref,
} from "@/lib/episodes";
import { POSTER_VARIANTS, posterPath } from "@/lib/posters";
import {
  baseOpenGraph,
  breadcrumbJsonLd,
  episodeDescription,
  episodeImageAlt,
  videoJsonLd,
  youtubeEmbedUrl,
} from "@/lib/seo";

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
  const description = episodeDescription(ep);
  const imageAlt = episodeImageAlt(ep);
  const { prev, next } = getNeighbours(ep);

  return {
    title: { absolute: pageTitle },
    description,
    alternates: { canonical },
    // rel=prev / rel=next: the episodes form one ordered series.
    pagination: {
      previous: prev ? episodeHref(prev) : null,
      next: next ? episodeHref(next) : null,
    },
    openGraph: {
      ...baseOpenGraph,
      type: "video.episode",
      title: titleGe,
      description,
      url: canonical,
      duration: ep.runtime,
      series: `${series.site_url}/`,
      images: [
        {
          url: posterPath(ep.poster, "og", "jpg"),
          width: POSTER_VARIANTS.og.w,
          height: POSTER_VARIANTS.og.h,
          alt: imageAlt,
        },
      ],
      ...(ep.youtube && {
        videos: [
          {
            url: youtubeEmbedUrl(ep.youtube),
            type: "text/html",
            width: 1280,
            height: 960,
          },
        ],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: titleGe,
      description,
      images: [{ url: posterPath(ep.poster, "twitter", "jpg"), alt: imageAlt }],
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

  // Resource hints: open the connection to the default video source early and
  // resolve the alternative one, so pressing play starts sooner.
  preconnect("https://archive.org");
  if (ep.youtube) prefetchDNS("https://www.youtube-nocookie.com");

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

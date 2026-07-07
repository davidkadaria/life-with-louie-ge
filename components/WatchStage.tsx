import Link from "next/link";
import { Player } from "@/components/Player";
import { episodeHref, type Episode, type SeriesData } from "@/lib/episodes";
import { posterPath } from "@/lib/posters";
import "./WatchStage.css";

interface WatchStageProps {
  ep: Episode;
  series: SeriesData;
  prev?: Episode;
  next?: Episode;
}

export function WatchStage({ ep, series, prev, next }: WatchStageProps) {
  return (
    <section className="c-stage">
      <header className="c-stage__head">
        <p className="c-tag">ახლა უყურებთ</p>
        <h1 className="c-stage__title">{ep.title_ka}</h1>
        <p className="c-stage__meta c-meta">
          <span className="c-stage__title-en">{ep.title_en}</span>
          <span>სეზონი {series.season}</span>
          <span>ეპიზოდი {ep.num}</span>
          <span>{ep.runtime_label}</span>
        </p>
      </header>

      <div className="c-player">
        <Player
          src={ep.video}
          poster={posterPath(ep.poster, "still", "jpg")}
          title={`${ep.title_ka} — ${ep.title_en}`}
          progressKey={episodeHref(ep)}
          thumbnails={`/thumbnails/${ep.poster}/thumbnails.vtt`}
        />
      </div>

      <nav className="c-stage__nav" aria-label="ეპიზოდებს შორის ნავიგაცია">
        {prev ? (
          <Link href={episodeHref(prev)} className="c-btn c-btn--ghost">
            <span aria-hidden="true">←</span> წინა
          </Link>
        ) : (
          <span />
        )}

        <a
          className="c-stage__source"
          href={ep.archive_page}
          target="_blank"
          rel="noopener noreferrer"
        >
          წყარო: Internet Archive
        </a>

        {next ? (
          <Link href={episodeHref(next)} className="c-btn c-btn--accent">
            შემდეგი <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </section>
  );
}

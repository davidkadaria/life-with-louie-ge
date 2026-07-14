import Link from "next/link";
import { Player } from "@/components/Player";
import { ShareButtons } from "@/components/ShareButtons";
import { episodeHref, type Episode } from "@/lib/episodes";
import { posterPath } from "@/lib/posters";
import "./WatchStage.css";

interface WatchStageProps {
  ep: Episode;
  /** absolute URL of this episode page, for share links */
  shareUrl: string;
  prev?: Episode;
  next?: Episode;
}

function ChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M15 5l-7 7 7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M9 5l7 7-7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WatchStage({ ep, shareUrl, prev, next }: WatchStageProps) {
  return (
    <section className="c-stage">
      <header className="c-stage__head">
        <p className="c-tag">ახლა უყურებთ</p>
        <h1 className="c-stage__title">{ep.title_ka}</h1>
        <p className="c-stage__meta c-meta">
          <span className="c-stage__title-en">{ep.title_en}</span>
          <span>სეზონი {ep.season}</span>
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
          duration={ep.runtime}
          thumbnails={`/thumbnails/${ep.poster}/thumbnails.vtt`}
        />
      </div>

      <nav className="c-stage__nav" aria-label="ეპიზოდებს შორის ნავიგაცია">
        {prev ? (
          <Link
            href={episodeHref(prev)}
            className="c-btn c-btn--ghost c-stage__navbtn"
          >
            <ChevronLeft /> წინა
          </Link>
        ) : (
          <span />
        )}

        <ShareButtons url={shareUrl} title={`${ep.title_ka} — ${ep.title_en}`} />

        {next ? (
          <Link
            href={episodeHref(next)}
            className="c-btn c-btn--accent c-stage__navbtn"
          >
            შემდეგი <ChevronRight />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </section>
  );
}

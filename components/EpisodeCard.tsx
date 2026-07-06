import Link from "next/link";
import { Poster } from "@/components/Poster";
import { episodeHref, type Episode } from "@/lib/episodes";
import "./EpisodeCard.css";

interface EpisodeCardProps {
  episode: Episode;
  priority?: boolean;
  /** the episode currently playing — highlighted and not a link */
  current?: boolean;
}

export function EpisodeCard({
  episode,
  priority = false,
  current = false,
}: EpisodeCardProps) {
  const num = String(episode.num).padStart(2, "0");
  const key = episodeHref(episode);

  const thumb = (
    <div
      className="o-aspect c-card__thumb"
      style={{ ["--o-aspect-ratio" as string]: "4 / 3" }}
    >
      <Poster
        base={episode.poster}
        variant="card"
        alt={`${episode.title_ka} — ${episode.title_en}`}
        sizes="(min-width: 992px) 25vw, (min-width: 768px) 33vw, 50vw"
        priority={priority}
        className="o-aspect__fill c-poster"
      />

      {current ? (
        <span className="c-card__now">
          <span className="c-card__now-dot" aria-hidden="true" />
          ახლა უყურებთ
        </span>
      ) : (
        <>
          <span className="c-card__overlay" aria-hidden="true" />
          <span className="c-card__play" aria-hidden="true" />
        </>
      )}

      <span className="c-card__dur">{episode.runtime_label}</span>
      <span className="c-card__progress" aria-hidden="true">
        <i />
      </span>
    </div>
  );

  const cap = (
    <div className="c-card__cap">
      <span className="c-card__num">{num}</span>
      <span className="c-card__title">
        {episode.title_ka}
        <span className="c-card__title-en">{episode.title_en}</span>
      </span>
    </div>
  );

  if (current) {
    return (
      <div className="c-card c-card--current" data-progress-key={key} aria-current="true">
        {thumb}
        {cap}
      </div>
    );
  }

  return (
    <Link href={key} className="c-card" data-progress-key={key}>
      {thumb}
      {cap}
    </Link>
  );
}

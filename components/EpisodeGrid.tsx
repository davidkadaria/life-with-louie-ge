import { EpisodeCard } from "@/components/EpisodeCard";
import type { Episode } from "@/lib/episodes";
import "./EpisodeGrid.css";

interface EpisodeGridProps {
  episodes: Episode[];
  priorityCount?: number;
  /** episode number currently playing (highlighted, non-clickable) */
  currentNum?: number;
}

export function EpisodeGrid({
  episodes,
  priorityCount = 4,
  currentNum,
}: EpisodeGridProps) {
  return (
    <ul role="list" className="c-episode-grid">
      {episodes.map((ep, i) => (
        <li key={`${ep.season_slug}-${ep.num}`}>
          <EpisodeCard
            episode={ep}
            priority={i < priorityCount}
            current={ep.num === currentNum}
          />
        </li>
      ))}
    </ul>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { EpisodeCard } from "@/components/EpisodeCard";
import type { Episode } from "@/lib/episodes";
import "./EpisodeStrip.css";

interface EpisodeStripProps {
  episodes: Episode[];
  /** episode number currently playing (highlighted, non-clickable) */
  currentNum?: number;
}

/**
 * Embla-powered strip of every episode — the compact "all episodes" affordance on
 * the watch page (the full grid lives on the home page). Drag/swipe + momentum,
 * arrow controls, and it opens on the current episode.
 */
export function EpisodeStrip({ episodes, currentNum }: EpisodeStripProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    containScroll: "trimSnaps",
    dragFree: true,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const sync = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    // open on the current episode, no animation
    const idx = episodes.findIndex((e) => e.num === currentNum);
    if (idx >= 0) emblaApi.scrollTo(idx, true);
    emblaApi.on("select", sync).on("reInit", sync);
    // seed the arrow states after paint (avoids a synchronous setState in-effect)
    const raf = requestAnimationFrame(sync);
    return () => {
      cancelAnimationFrame(raf);
      emblaApi.off("select", sync).off("reInit", sync);
    };
  }, [emblaApi, episodes, currentNum, sync]);

  return (
    <div className="c-strip">
      <button
        type="button"
        className="c-strip__arrow c-strip__arrow--prev"
        aria-label="წინა ეპიზოდები"
        onClick={() => emblaApi?.scrollPrev()}
        disabled={!canPrev}
      >
        <span aria-hidden="true">←</span>
      </button>

      <div className="c-strip__viewport" ref={emblaRef}>
        <div className="c-strip__container">
          {episodes.map((ep) => (
            <div className="c-strip__slide" key={`${ep.season_slug}-${ep.num}`}>
              <EpisodeCard episode={ep} current={ep.num === currentNum} />
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="c-strip__arrow c-strip__arrow--next"
        aria-label="შემდეგი ეპიზოდები"
        onClick={() => emblaApi?.scrollNext()}
        disabled={!canNext}
      >
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}

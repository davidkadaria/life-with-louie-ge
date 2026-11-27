"use client";

import { useState, useSyncExternalStore } from "react";
import { Player } from "@/components/Player";
import type { PlayerProps } from "@/components/VideoPlayer";
import {
  DEFAULT_SOURCE,
  readSource,
  saveSource,
  subscribeSource,
  type VideoSource,
} from "@/lib/source";
import "./SourcePlayer.css";

const SOURCES: { id: VideoSource; label: string }[] = [
  { id: "archive", label: "Archive.org" },
  { id: "youtube", label: "YouTube" },
];

type SourcePlayerProps = Omit<PlayerProps, "autoPlay" | "onFail">;

/**
 * The player plus a source switch (Internet Archive / YouTube). Both sources
 * run through the same Vidstack player and the same progress store, so
 * switching resumes at the same position. Episodes without a YouTube id show
 * the Archive file with no switch.
 *
 * If the chosen source errors or stays stuck, the player switches to the other
 * one by itself - once per page, and without touching the saved preference
 * (the outage may be temporary).
 */
export function SourcePlayer({ youtube, ...props }: SourcePlayerProps) {
  const preferred = useSyncExternalStore(
    subscribeSource,
    readSource,
    () => DEFAULT_SOURCE
  );
  // Source forced by the automatic fallback, for this page view only.
  const [fallback, setFallback] = useState<VideoSource | null>(null);

  const source: VideoSource = youtube ? (fallback ?? preferred) : "archive";

  function choose(next: VideoSource) {
    setFallback(null);
    saveSource(next);
  }

  function onFail() {
    setFallback(source === "archive" ? "youtube" : "archive");
  }

  return (
    <>
      {youtube && (
        <div className="c-source">
          <span className="c-source__label" id="c-source-label">
            წყარო:
          </span>
          <div
            className="c-source__tabs"
            role="group"
            aria-labelledby="c-source-label"
          >
            {SOURCES.map((s) => (
              <button
                key={s.id}
                type="button"
                className="c-source__tab"
                aria-pressed={source === s.id}
                onClick={() => choose(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
          <span className="c-source__hint" aria-live="polite">
            {fallback
              ? "წყარო ავტომატურად შეიცვალა."
              : "არ მუშაობს? სცადე ალტერნატიული წყარო."}
          </span>
        </div>
      )}

      <div className="c-player">
        {/* key → a fresh player per source (the provider can't be hot-swapped
            cleanly); the saved position carries over through the storage. */}
        <Player
          key={source}
          {...props}
          youtube={source === "youtube" ? youtube : undefined}
          // after a fallback: carry on playing, and don't bounce back again
          autoPlay={fallback !== null}
          onFail={youtube && fallback === null ? onFail : undefined}
        />
      </div>
    </>
  );
}

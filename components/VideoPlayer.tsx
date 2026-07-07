"use client";

import { useEffect, useRef } from "react";

import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";

import {
  MediaPlayer,
  MediaProvider,
  Poster as MediaPoster,
  type MediaPlayerInstance,
} from "@vidstack/react";
import {
  DefaultVideoLayout,
  defaultLayoutIcons,
} from "@vidstack/react/player/layouts/default";

import { readProgress, saveProgress } from "@/lib/progress";

export interface PlayerProps {
  src: string;
  poster: string;
  title: string;
  /** episode URL path, used as the progress key (e.g. "/se-01/ep-02/") */
  progressKey: string;
  /** WebVTT of scrubber-preview thumbnails (sprite `#xywh=` regions) */
  thumbnails?: string;
}

/**
 * Vidstack implementation. Rendered client-only (see Player.tsx). Persists:
 *  - global prefs (volume, mute, rate, captions) via Vidstack `storage`;
 *  - per-episode resume position via our own progress store (so the home
 *    button + card progress bars can read it).
 */
export function VideoPlayer({ src, poster, title, progressKey, thumbnails }: PlayerProps) {
  const player = useRef<MediaPlayerInstance>(null);

  useEffect(() => {
    const p = player.current;
    if (!p) return;

    let didSeek = false;
    let lastWrite = 0;

    const onCanPlay = () => {
      if (didSeek) return;
      didSeek = true;
      const saved = readProgress()[progressKey];
      const dur = p.duration || saved?.d || 0;
      if (saved && saved.t > 5 && dur && saved.t < dur - 12) {
        try {
          p.currentTime = saved.t;
        } catch {
          /* ignore */
        }
      }
    };
    const onTimeUpdate = () => {
      const now = Date.now();
      if (now - lastWrite < 4000) return;
      lastWrite = now;
      if (p.duration) saveProgress(progressKey, p.currentTime, p.duration);
    };
    const onEnded = () => {
      if (p.duration) saveProgress(progressKey, p.duration, p.duration);
    };

    p.addEventListener("can-play", onCanPlay);
    p.addEventListener("time-update", onTimeUpdate);
    p.addEventListener("ended", onEnded);
    return () => {
      p.removeEventListener("can-play", onCanPlay);
      p.removeEventListener("time-update", onTimeUpdate);
      p.removeEventListener("ended", onEnded);
    };
  }, [progressKey]);

  return (
    <MediaPlayer
      ref={player}
      className="c-player__frame"
      title={title}
      src={{ src, type: "video/mp4" }}
      poster={poster}
      playsInline
      load="play"
      posterLoad="eager"
      // No aspectRatio: the player element fills the full .c-player container (so
      // the controls bar is full-width); the video CONTENT is letterboxed to its
      // native ratio inside it via object-fit: contain (see Player.css).
      // Global prefs (volume, mute, rate, audio gain, captions/lang).
      storage="lwl-media"
    >
      <MediaProvider />
      <MediaPoster className="vds-poster" src={poster} alt={title} />
      <DefaultVideoLayout thumbnails={thumbnails} icons={defaultLayoutIcons} />
    </MediaPlayer>
  );
}

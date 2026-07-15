"use client";

import { useMemo, useRef } from "react";

import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";

import {
  MediaPlayer,
  MediaProvider,
  Poster as MediaPoster,
  SeekButton,
  type MediaPlayerInstance,
} from "@vidstack/react";
import {
  DefaultVideoLayout,
  defaultLayoutIcons,
} from "@vidstack/react/player/layouts/default";

// Reuse the layout's own seek arrows (avoids a separate media-icons dependency).
const SeekBackwardIcon = defaultLayoutIcons.SeekButton.Backward;
const SeekForwardIcon = defaultLayoutIcons.SeekButton.Forward;

const seekBackButton = (
  <SeekButton className="vds-button c-player__seek" seconds={-10} aria-label="10 წამით უკან">
    <SeekBackwardIcon className="vds-icon" />
  </SeekButton>
);
const seekForwardButton = (
  <SeekButton className="vds-button c-player__seek" seconds={10} aria-label="10 წამით წინ">
    <SeekForwardIcon className="vds-icon" />
  </SeekButton>
);

import { createEpisodeStorage } from "@/lib/mediaStorage";
import { kaPlayerTranslations } from "@/lib/playerI18n";

export interface PlayerProps {
  src: string;
  poster: string;
  /** label for the poster/aria only - NOT shown in the control bar */
  title: string;
  /** episode URL path, used as the progress key (e.g. "/se-01/ep-02/") */
  progressKey: string;
  /** episode length in seconds, so resume/progress knows the duration */
  duration: number;
  /** WebVTT of scrubber-preview thumbnails (sprite `#xywh=` regions) */
  thumbnails?: string;
}

/**
 * Vidstack implementation. Rendered client-only (see Player.tsx). Playback
 * position (resume) and global prefs are persisted by the player itself through
 * `createEpisodeStorage`, which writes to the same `lwl-progress` store the
 * cards + home button read - so there are no separate tracking listeners here.
 */
export function VideoPlayer({
  src,
  poster,
  title,
  progressKey,
  duration,
  thumbnails,
}: PlayerProps) {
  const player = useRef<MediaPlayerInstance>(null);
  const storage = useMemo(
    () => createEpisodeStorage(progressKey, duration),
    [progressKey, duration]
  );

  return (
    <MediaPlayer
      ref={player}
      className="c-player__frame"
      src={{ src, type: "video/mp4" }}
      poster={poster}
      playsInline
      load="play"
      posterLoad="eager"
      // No `title` prop → the control bar shows no title (by request). The player
      // element fills the full .c-player container; the video CONTENT is
      // letterboxed to its native ratio via object-fit: contain (see Player.css).
      storage={storage}
    >
      <MediaProvider />
      <MediaPoster className="vds-poster" src={poster} alt={title} />
      <DefaultVideoLayout
        thumbnails={thumbnails}
        icons={defaultLayoutIcons}
        translations={kaPlayerTranslations}
        // Audio "boost"/gain slider isn't useful here - hide it.
        noAudioGain
        seekStep={10}
        // The default layout ships no skip buttons, so add ±10s seek buttons.
        // Desktop: both after the play button. Mobile: play/pause stays BETWEEN
        // them (cleaner on the narrow centred row).
        slots={{
          largeLayout: {
            afterPlayButton: (
              <>
                {seekBackButton}
                {seekForwardButton}
              </>
            ),
          },
          smallLayout: {
            beforePlayButton: seekBackButton,
            afterPlayButton: seekForwardButton,
          },
        }}
      />
    </MediaPlayer>
  );
}

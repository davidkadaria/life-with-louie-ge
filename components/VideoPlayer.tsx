"use client";

import { useEffect, useMemo, useRef } from "react";

import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";

import {
  MediaPlayer,
  MediaProvider,
  Poster as MediaPoster,
  SeekButton,
  isYouTubeProvider,
  type MediaErrorDetail,
  type MediaPlayerInstance,
  type MediaProviderAdapter,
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
  /** direct MP4 on the Internet Archive */
  src: string;
  /** YouTube video id - when set, the player streams from YouTube instead */
  youtube?: string;
  poster: string;
  /** label for the poster/aria only - NOT shown in the control bar */
  title: string;
  /** episode URL path, used as the progress key (e.g. "/se-01/ep-02/") */
  progressKey: string;
  /** episode length in seconds, so resume/progress knows the duration */
  duration: number;
  /** WebVTT of scrubber-preview thumbnails (sprite `#xywh=` regions) */
  thumbnails?: string;
  /** start playing straight away (used after an automatic source switch) */
  autoPlay?: boolean;
  /**
   * Called once when this source can't play: a load error, or playback that
   * was asked for but hasn't started / resumed within STALL_MS.
   */
  onFail?: () => void;
}

/** How long requested playback may stay stuck before the source counts as failed. */
const STALL_MS = 20_000;

/**
 * Vidstack implementation. Rendered client-only (see Player.tsx). Playback
 * position (resume) and global prefs are persisted by the player itself through
 * `createEpisodeStorage`, which writes to the same `lwl-progress` store the
 * cards + home button read - so there are no separate tracking listeners here.
 */
function onProviderChange(provider: MediaProviderAdapter | null) {
  // Georgian interface language for the YouTube embed.
  if (isYouTubeProvider(provider)) provider.language = "ka";
}

export function VideoPlayer({
  src,
  youtube,
  poster,
  title,
  progressKey,
  duration,
  thumbnails,
  autoPlay = false,
  onFail,
}: PlayerProps) {
  const player = useRef<MediaPlayerInstance>(null);
  const storage = useMemo(
    () => createEpisodeStorage(progressKey, duration),
    [progressKey, duration]
  );

  // ---- failure watchdog (only when there is another source to fall back to) ----
  const stallTimer = useRef<number | undefined>(undefined);
  const failed = useRef(false);

  function disarm() {
    window.clearTimeout(stallTimer.current);
  }
  function fail() {
    if (failed.current || !onFail) return;
    failed.current = true;
    disarm();
    onFail();
  }
  /** (Re)start the countdown; `playing` / `pause` cancel it. */
  function arm() {
    if (failed.current || !onFail) return;
    disarm();
    stallTimer.current = window.setTimeout(fail, STALL_MS);
  }
  function onError(detail: MediaErrorDetail) {
    // code 1 = the load was aborted on purpose (e.g. source change) - not a failure
    if (detail.code !== 1) fail();
  }
  function onWaiting() {
    // buffering mid-playback; ignore buffering while paused (e.g. a paused seek)
    if (player.current && !player.current.paused) arm();
  }

  useEffect(() => {
    // An auto-started player gets no play request event, so start the countdown here.
    if (autoPlay) arm();

    // A file that can't be fetched (404, network down) raises `error` on the
    // <source> / <video> element only: it doesn't bubble and the player doesn't
    // re-emit it, so catch it in the capture phase on the player root.
    const root = player.current?.el;
    const onNativeError = (e: Event) => {
      const t = e.target;
      if (t instanceof HTMLSourceElement || t instanceof HTMLVideoElement) fail();
    };
    root?.addEventListener("error", onNativeError, true);

    return () => {
      root?.removeEventListener("error", onNativeError, true);
      disarm();
    };
    // mount-only: the player is re-created (keyed) whenever the source changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <MediaPlayer
      ref={player}
      className={
        youtube ? "c-player__frame c-player__frame--youtube" : "c-player__frame"
      }
      // Both sources share this player (same controls, same resume store).
      src={youtube ? `youtube/${youtube}` : { src, type: "video/mp4" }}
      onProviderChange={onProviderChange}
      poster={poster}
      playsInline
      autoPlay={autoPlay}
      // "play" = nothing is fetched until the viewer presses play
      load={autoPlay ? "eager" : "play"}
      onMediaPlayRequest={arm}
      onWaiting={onWaiting}
      onPlaying={disarm}
      onPause={disarm}
      onError={onError}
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

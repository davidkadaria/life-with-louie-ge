"use client";

import dynamic from "next/dynamic";
import "./Player.css";
import type { PlayerProps } from "./VideoPlayer";

/**
 * Client-only wrapper around the Vidstack player. The rest of the app talks to
 * this component only, so the underlying player can be swapped without touching
 * page code. ssr:false keeps Vidstack out of the static prerender.
 */
const VideoPlayer = dynamic(
  () => import("./VideoPlayer").then((m) => m.VideoPlayer),
  {
    ssr: false,
    loading: () => <div className="c-player__frame" aria-busy="true" />,
  }
);

export function Player(props: PlayerProps) {
  return <VideoPlayer {...props} />;
}

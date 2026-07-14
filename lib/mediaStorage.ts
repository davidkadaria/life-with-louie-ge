import type { MediaStorage } from "@vidstack/react";
import { readProgress, saveProgress } from "@/lib/progress";

/**
 * A Vidstack `MediaStorage` that IS our progress store - the player saves and
 * resumes playback position through this (its own default mechanism), writing to
 * the same `lwl-progress` map the episode cards + home button read. No separate
 * time-update listeners; the player is the single source of truth.
 *
 * Global prefs (volume, mute, rate, captions, lang, gain) persist under one
 * shared key so they carry across episodes.
 */
const PREFS_KEY = "lwl-media-prefs";

type Prefs = {
  volume?: number;
  muted?: boolean;
  rate?: number;
  lang?: string | null;
  captions?: boolean;
  gain?: number | null;
};

function readPrefs(): Prefs {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(PREFS_KEY) || "{}") as Prefs;
  } catch {
    return {};
  }
}

function writePref<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
  if (typeof window === "undefined") return;
  try {
    const p = readPrefs();
    p[key] = value;
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  } catch {
    /* ignore quota / private mode */
  }
}

/**
 * @param progressKey episode URL path, e.g. "/se-01/ep-02/"
 * @param duration    episode length in seconds (from episodes.json)
 */
export function createEpisodeStorage(
  progressKey: string,
  duration: number
): MediaStorage {
  return {
    // ---- per-episode resume position (our lwl-progress store) ----
    async getTime() {
      const saved = readProgress()[progressKey];
      if (!saved) return null;
      // don't resume within the first few seconds or the final stretch
      if (saved.t <= 5 || (duration && saved.t >= duration - 12)) return null;
      return saved.t;
    },
    async setTime(time, ended) {
      saveProgress(progressKey, ended ? duration || time : time, duration);
    },

    // ---- global prefs (shared across episodes) ----
    async getVolume() {
      const v = readPrefs().volume;
      return typeof v === "number" ? v : null;
    },
    async setVolume(volume) {
      writePref("volume", volume);
    },
    async getMuted() {
      const m = readPrefs().muted;
      return typeof m === "boolean" ? m : null;
    },
    async setMuted(muted) {
      writePref("muted", muted);
    },
    async getPlaybackRate() {
      const r = readPrefs().rate;
      return typeof r === "number" ? r : null;
    },
    async setPlaybackRate(rate) {
      writePref("rate", rate);
    },
    async getLang() {
      return readPrefs().lang ?? null;
    },
    async setLang(lang) {
      writePref("lang", lang);
    },
    async getCaptions() {
      const c = readPrefs().captions;
      return typeof c === "boolean" ? c : null;
    },
    async setCaptions(captions) {
      writePref("captions", captions);
    },
    async getAudioGain() {
      const g = readPrefs().gain;
      return typeof g === "number" ? g : null;
    },
    async setAudioGain(gain) {
      writePref("gain", gain);
    },
    async getVideoQuality() {
      return null;
    },
  };
}

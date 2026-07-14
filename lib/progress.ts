/**
 * Per-episode watch progress, persisted in localStorage (client only).
 * Keyed by the episode's URL path (e.g. "/se-01/ep-02/") so it maps directly
 * to navigation and to each card's data attribute.
 *
 * Powers: resume playback, the home "keep/start watching" button, and the
 * progress bar on each episode card. (Global player prefs - volume, rate,
 * captions - are handled separately by Vidstack's own `storage`.)
 */
export interface EpProgress {
  t: number; // seconds watched
  d: number; // duration seconds
  at: number; // last-updated epoch ms
}
export type ProgressMap = Record<string, EpProgress>;

const KEY = "lwl-progress";

export function readProgress(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "{}") as ProgressMap;
  } catch {
    return {};
  }
}

export function saveProgress(key: string, t: number, d: number): void {
  if (typeof window === "undefined" || !d || !isFinite(d) || !isFinite(t)) return;
  try {
    const map = readProgress();
    map[key] = { t: Math.round(t), d: Math.round(d), at: Date.now() };
    window.localStorage.setItem(KEY, JSON.stringify(map));
    window.dispatchEvent(new Event("lwl-progress-change"));
  } catch {
    /* ignore quota / private mode */
  }
}

export function progressPct(p: EpProgress | undefined): number {
  if (!p || !p.d) return 0;
  return Math.min(100, Math.max(0, (p.t / p.d) * 100));
}

/** Episode key most recently watched (for "keep watching"), or null. */
export function mostRecentKey(): string | null {
  const map = readProgress();
  let best: string | null = null;
  let bestAt = -1;
  for (const [k, p] of Object.entries(map)) {
    if (p.at > bestAt) {
      best = k;
      bestAt = p.at;
    }
  }
  return best;
}

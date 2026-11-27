/**
 * Preferred video source, shared by every episode page. The Internet Archive
 * file is the default; YouTube is the alternative (a second, independent
 * server). Stored in localStorage so the viewer's choice sticks across episodes.
 */
export type VideoSource = "youtube" | "archive";

export const DEFAULT_SOURCE: VideoSource = "archive";

const KEY = "lwl-source";
const EVENT = "lwl-source-change";

export function readSource(): VideoSource {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "archive" || v === "youtube" ? v : DEFAULT_SOURCE;
  } catch {
    return DEFAULT_SOURCE;
  }
}

export function saveSource(source: VideoSource): void {
  try {
    window.localStorage.setItem(KEY, source);
  } catch {
    /* ignore quota / private mode */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeSource(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

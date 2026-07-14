"use client";

import { useSyncExternalStore } from "react";
import "./ThemeToggle.css";

type Theme = "light" | "dark";

/**
 * Light / dark toggle. The theme lives on <html data-theme> (applied before
 * paint by the inline script in the root layout, so there's no flash). This
 * component subscribes to that external state via useSyncExternalStore, which
 * keeps the label correct without a setState-in-effect and reconciles cleanly
 * after hydration.
 */
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("lwl-theme", next);
    } catch {
      /* ignore storage errors (private mode) */
    }
  }

  return (
    <button
      type="button"
      className="c-theme"
      data-theme={theme}
      onClick={toggle}
      aria-label={theme === "dark" ? "ნათელ თემაზე გადართვა" : "მუქ თემაზე გადართვა"}
      title={theme === "dark" ? "ნათელი თემა" : "მუქი თემა"}
    >
      <span className="c-theme__icon" aria-hidden="true">
        {/* sun (shown in light) */}
        <svg className="c-theme__sun" viewBox="0 0 24 24" width="20" height="20">
          <circle cx="12" cy="12" r="4.2" fill="currentColor" />
          <g
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="c-theme__rays"
          >
            <line x1="12" y1="1.5" x2="12" y2="4" />
            <line x1="12" y1="20" x2="12" y2="22.5" />
            <line x1="1.5" y1="12" x2="4" y2="12" />
            <line x1="20" y1="12" x2="22.5" y2="12" />
            <line x1="4.2" y1="4.2" x2="6" y2="6" />
            <line x1="18" y1="18" x2="19.8" y2="19.8" />
            <line x1="19.8" y1="4.2" x2="18" y2="6" />
            <line x1="6" y1="18" x2="4.2" y2="19.8" />
          </g>
        </svg>
        {/* moon (shown in dark) */}
        <svg className="c-theme__moon" viewBox="0 0 24 24" width="20" height="20">
          <path
            fill="currentColor"
            d="M20.5 14.2A8.2 8.2 0 0 1 9.8 3.5a8.2 8.2 0 1 0 10.7 10.7Z"
          />
        </svg>
      </span>
    </button>
  );
}

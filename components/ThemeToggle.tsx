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
      onClick={toggle}
      aria-label={theme === "dark" ? "ნათელ თემაზე გადართვა" : "მუქ თემაზე გადართვა"}
    >
      <span className="c-theme__dot" aria-hidden="true" />
      {theme === "dark" ? "მუქი" : "ნათელი"}
    </button>
  );
}

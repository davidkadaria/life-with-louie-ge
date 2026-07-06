"use client";

import { useEffect } from "react";
import { readProgress, progressPct } from "@/lib/progress";

/**
 * Hydrates every episode card's progress bar from the stored watch progress.
 * The cards are static HTML (`[data-progress-key]` + `.c-card__progress > i`);
 * this fills the bars on the client and updates them when progress changes.
 * Renders nothing.
 */
export function ProgressBars() {
  useEffect(() => {
    const apply = () => {
      const map = readProgress();
      document
        .querySelectorAll<HTMLElement>("[data-progress-key]")
        .forEach((card) => {
          const key = card.dataset.progressKey;
          const bar = card.querySelector<HTMLElement>(".c-card__progress > i");
          if (key && bar) bar.style.width = `${progressPct(map[key])}%`;
        });
    };
    apply();
    window.addEventListener("lwl-progress-change", apply);
    window.addEventListener("storage", apply);
    return () => {
      window.removeEventListener("lwl-progress-change", apply);
      window.removeEventListener("storage", apply);
    };
  }, []);

  return null;
}

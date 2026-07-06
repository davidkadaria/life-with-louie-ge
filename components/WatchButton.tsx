"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { mostRecentKey } from "@/lib/progress";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("lwl-progress-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("lwl-progress-change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Home CTA. With no saved progress it starts the first episode ("start
 * watching"); once something's been played it resumes the most recent one
 * ("keep watching"). SSR renders the "start" state; useSyncExternalStore
 * reconciles to the client value without a hydration mismatch.
 */
export function WatchButton({ firstHref }: { firstHref: string }) {
  const recent = useSyncExternalStore(subscribe, mostRecentKey, () => null);
  const href = recent ?? firstHref;
  return (
    <Link href={href} className="c-btn c-btn--accent">
      {recent ? "ყურების გაგრძელება" : "ყურების დაწყება"}
    </Link>
  );
}

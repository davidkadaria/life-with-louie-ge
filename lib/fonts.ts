import localFont from "next/font/local";

/**
 * Self-hosted fonts (no external requests, no layout shift).
 * Exposed as CSS custom properties consumed by the hand-written stylesheets.
 *
 *   --font-display : ALK Rounded Mtav Med  (wordmark + headings, all-caps Georgian)
 *   --font-body    : FiraGO                (bilingual KA + EN body / UI)
 */
export const displayFont = localFont({
  src: "../app/fonts/alk-rounded-mtav-med.woff2",
  variable: "--font-display",
  weight: "500",
  display: "swap",
});

export const bodyFont = localFont({
  variable: "--font-body",
  display: "swap",
  src: [
    { path: "../app/fonts/firago-400.woff2", weight: "400", style: "normal" },
    { path: "../app/fonts/firago-500.woff2", weight: "500", style: "normal" },
    { path: "../app/fonts/firago-600.woff2", weight: "600", style: "normal" },
    { path: "../app/fonts/firago-700.woff2", weight: "700", style: "normal" },
  ],
});

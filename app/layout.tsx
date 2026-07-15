import type { Metadata, Viewport } from "next";

// Global foundation stylesheets - imported once here, in cascade order.
// Component styles live next to each component (imported by the component).
import "@/styles/base.css";
import "@/styles/objects.css";
import "@/styles/elements.css";
import "@/styles/utilities.css";

import { displayFont, bodyFont } from "@/lib/fonts";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Analytics } from "@/components/Analytics";
import { getSeries } from "@/lib/episodes";

const series = getSeries();

export const metadata: Metadata = {
  metadataBase: new URL(series.site_url),
  title: {
    default: "Life with Louie - ლუი ანდერსონი ქართულად",
    template: "%s · Life with Louie",
  },
  description: series.note_ka,
  applicationName: "Life with Louie",
  openGraph: {
    type: "website",
    siteName: "Life with Louie",
    locale: "ka_GE",
    // Default share card (project key art); episode pages override per episode.
    images: ["/og.jpg"],
  },
  twitter: { card: "summary_large_image", images: ["/og-twitter.jpg"] },
  robots: { index: true, follow: true },
  verification: { google: "rPSi1dcjtPwMoj3wBXSyObVvdGEE2bXTlBvBx4sA9Bo" },
};

// Browser UI (address bar) colour, matched to the page background per theme.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4ead6" },
    { media: "(prefers-color-scheme: dark)", color: "#1f1812" },
  ],
};

// Applies the persisted (or system) theme before first paint - no flash.
const themeScript = `(function(){try{var t=localStorage.getItem('lwl-theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ka"
      suppressHydrationWarning
      className={`${displayFont.variable} ${bodyFont.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Analytics />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

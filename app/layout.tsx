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
import { SITE_NAME, SITE_TITLE, baseOpenGraph } from "@/lib/seo";

const series = getSeries();

export const metadata: Metadata = {
  metadataBase: new URL(series.site_url),
  title: {
    default: SITE_TITLE,
    template: "%s · Life with Louie",
  },
  description: series.note_ka,
  applicationName: SITE_NAME,
  // Home-screen title on iOS (the manifest covers Android / desktop).
  appleWebApp: { title: SITE_NAME },
  // No phone numbers / addresses on the site - stop iOS auto-linking digits.
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    ...baseOpenGraph,
    type: "website",
    // Default share card (project key art); episode pages override per episode.
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: SITE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "/og-twitter.jpg", alt: SITE_TITLE }],
  },
  // Let Google show full-size image / video previews and untruncated snippets.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-video-preview": -1,
      "max-snippet": -1,
    },
  },
  verification: { google: "rPSi1dcjtPwMoj3wBXSyObVvdGEE2bXTlBvBx4sA9Bo" },
};

// Browser UI (address bar) colour, matched to the page background per theme.
export const viewport: Viewport = {
  // Both themes are supported - native form controls / scrollbars follow suit.
  colorScheme: "light dark",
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

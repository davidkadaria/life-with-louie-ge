import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { EpisodeGrid } from "@/components/EpisodeGrid";
import { ProgressBars } from "@/components/ProgressBars";
import { getSeries } from "@/lib/episodes";
import { seriesJsonLd } from "@/lib/seo";

const series = getSeries();

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Life with Louie - ლუი ანდერსონი ქართულად",
    description: series.note_ka,
    url: "/",
    // Project key art (assets/), not an episode still - see also the layout default.
    images: ["/og.jpg"],
  },
  twitter: { images: ["/og-twitter.jpg"] },
};

export default function HomePage() {
  return (
    <div className="o-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(seriesJsonLd(series)).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />
      <ProgressBars />
      <Hero series={series} />

      <div id="episodes">
        {series.seasons.map((s, si) => (
          <section
            key={s.season}
            id={`se-${String(s.season).padStart(2, "0")}`}
            className={si > 0 ? "u-mt-lg" : undefined}
          >
            <div className="c-section-head">
              <h2 className="c-section-head__title">
                სეზონი {s.season}{" "}
                <span className="u-text-muted">
                  · {s.episodes.length} ეპიზოდი
                </span>
              </h2>
            </div>
            <EpisodeGrid
              episodes={s.episodes}
              priorityCount={si === 0 ? 4 : 0}
            />
          </section>
        ))}
      </div>
    </div>
  );
}

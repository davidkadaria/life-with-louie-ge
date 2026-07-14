import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { EpisodeGrid } from "@/components/EpisodeGrid";
import { ProgressBars } from "@/components/ProgressBars";
import { getSeries, getEpisodes } from "@/lib/episodes";
import { posterPath } from "@/lib/posters";

const series = getSeries();
const episodes = getEpisodes();

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Life with Louie — ლუი ანდერსონი ქართულად",
    description: series.note_ka,
    url: "/",
    images: [posterPath(episodes[0].poster, "og", "jpg")],
  },
};

export default function HomePage() {
  return (
    <div className="o-container">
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
              <span className="c-section-head__meta">{s.year_label}</span>
            </div>
            <EpisodeGrid
              episodes={s.episodes}
              priorityCount={si === 0 ? 4 : 0}
            />
          </section>
        ))}
      </div>

      <section id="about" className="u-mt-lg" style={{ maxWidth: "60ch" }}>
        <div className="c-section-head">
          <h2 className="c-section-head__title">პროექტის შესახებ</h2>
        </div>
        <p className="u-text-muted">{series.note_ka}</p>
      </section>
    </div>
  );
}

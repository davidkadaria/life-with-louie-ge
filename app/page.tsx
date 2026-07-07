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

      <section id="episodes">
        <div className="c-section-head">
          <h2 className="c-section-head__title">
            სეზონი {series.season}{" "}
            <span className="u-text-muted">· {episodes.length} ეპიზოდი</span>
          </h2>
          <span className="c-section-head__meta">{series.year_label}</span>
        </div>
        <EpisodeGrid episodes={episodes} />
      </section>

      <section id="about" className="u-mt-lg" style={{ maxWidth: "60ch" }}>
        <div className="c-section-head">
          <h2 className="c-section-head__title">პროექტის შესახებ</h2>
        </div>
        <p className="u-text-muted">{series.note_ka}</p>
      </section>
    </div>
  );
}

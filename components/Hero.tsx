import { episodeHref, type SeriesData } from "@/lib/episodes";
import { WatchButton } from "@/components/WatchButton";
import "./Hero.css";

interface HeroProps {
  series: SeriesData;
}

const AVIF = "/hero/hero-480.avif 480w, /hero/hero-760.avif 760w, /hero/hero-1000.avif 1000w";
const WEBP = "/hero/hero-480.webp 480w, /hero/hero-760.webp 760w, /hero/hero-1000.webp 1000w";
const JPG = "/hero/hero-480.jpg 480w, /hero/hero-760.jpg 760w, /hero/hero-1000.jpg 1000w";
const SIZES = "(min-width: 992px) 300px, 60vw";

export function Hero({ series }: HeroProps) {
  return (
    <section className="c-hero">
      <div className="c-hero__grid">
        <div className="c-hero__art">
          <picture>
            <source type="image/avif" srcSet={AVIF} sizes={SIZES} />
            <source type="image/webp" srcSet={WEBP} sizes={SIZES} />
            <img
              className="c-hero__img"
              src="/hero/hero-1000.jpg"
              srcSet={JPG}
              sizes={SIZES}
              width={1000}
              height={1500}
              alt="Life with Louie — ლუი ანდერსონი"
              loading="eager"
              fetchPriority="high"
            />
          </picture>
        </div>

        <div className="c-hero__intro">
          <p className="c-tag">ქართული გახმოვანება · სეზონი {series.season}</p>
          <h1 className="c-hero__title">
            LIFE WITH LOUIE
            <span className="c-hero__title-ka">{series.series_ka}</span>
          </h1>

          <ul className="c-hero__facts" role="list">
            <li>{series.episodes.length} ეპიზოდი</li>
            <li>{series.year_label}</li>
            <li>ქართული დუბლი</li>
          </ul>

          <p className="c-hero__lead">{series.note_ka}</p>

          <div className="c-hero__actions">
            <WatchButton firstHref={episodeHref(series.episodes[0])} />
          </div>
        </div>
      </div>
    </section>
  );
}

import "./SiteFooter.css";

// Project start year — the footer shows "2026", then "2026–<current>" in later
// years. Evaluated at build time (static export), so it updates on each deploy.
const START_YEAR = 2026;

export function SiteFooter() {
  const now = new Date().getFullYear();
  const years = now > START_YEAR ? `${START_YEAR}–${now}` : `${START_YEAR}`;

  return (
    <footer className="c-footer">
      <div className="o-container c-footer__inner">
        <div className="c-footer__main">
          <p className="c-footer__title">Life with Louie — Georgian fan dub</p>
          <p className="c-footer__note">
            A non-commercial fan project. Not affiliated with, or endorsed by,
            the rights holders — no ownership is claimed over the original
            characters, audio, or video.
          </p>
        </div>

        <div className="c-footer__meta">
          <a
            className="c-footer__ia"
            href="https://archive.org/details/@dato_kadaria"
            target="_blank"
            rel="noopener noreferrer"
          >
            All episodes on the Internet Archive →
          </a>
          <span className="c-footer__year">{years}</span>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="o-container" style={{ paddingBlock: "var(--space-2xl)" }}>
      <p className="c-tag">404</p>
      <h1 className="c-hero__title" style={{ fontSize: "clamp(2rem, 5vw, 3rem)" }}>
        გვერდი ვერ მოიძებნა
      </h1>
      <p className="u-text-muted" style={{ marginBlock: "var(--space-sm) var(--space-md)" }}>
        ეს გვერდი არ არსებობს ან გადატანილია.
      </p>
      <Link href="/" className="c-btn c-btn--accent">
        მთავარ გვერდზე დაბრუნება
      </Link>
    </div>
  );
}

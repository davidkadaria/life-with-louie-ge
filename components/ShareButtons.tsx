import "./ShareButtons.css";

interface ShareButtonsProps {
  /** absolute URL of the episode page to share */
  url: string;
  /** text used as the share caption where the platform supports it */
  title: string;
}

const ICONS = {
  facebook: (
    <path d="M14 21v-7h2.4l.4-2.9H14V9.2c0-.85.24-1.42 1.45-1.42h1.55V5.2A20.6 20.6 0 0 0 14.74 5c-2.23 0-3.76 1.36-3.76 3.86v2.24H8.5V14h2.48v7H14z" />
  ),
  x: (
    <path d="M17.53 4h2.9l-6.34 7.24L21.6 20h-5.83l-4.56-5.96L5.99 20H3.08l6.78-7.75L2.9 4h5.98l4.12 5.45L17.53 4zm-1.02 14.26h1.6L7.56 5.66H5.83l10.68 12.6z" />
  ),
  linkedin: (
    <path d="M6.94 8.8H4V21h2.94V8.8zM5.47 4a1.7 1.7 0 1 0 0 3.42 1.7 1.7 0 0 0 0-3.42zM21 21v-6.72c0-3.2-1.71-4.7-3.99-4.7-1.84 0-2.66 1.01-3.12 1.72V8.8h-2.94c.04.83 0 12.2 0 12.2h2.94v-6.82c0-.26.02-.52.1-.71.2-.52.68-1.06 1.48-1.06 1.05 0 1.47.8 1.47 1.97V21H21z" />
  ),
};

const platforms = [
  {
    key: "facebook",
    label: "Facebook-ზე გაზიარება",
    href: (u: string) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}`,
  },
  {
    key: "x",
    label: "X-ზე გაზიარება",
    href: (u: string, t: string) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(
        u
      )}&text=${encodeURIComponent(t)}`,
  },
  {
    key: "linkedin",
    label: "LinkedIn-ზე გაზიარება",
    href: (u: string) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        u
      )}`,
  },
] as const;

/** Social share links (open the platform's own share dialog in a new tab). */
export function ShareButtons({ url, title }: ShareButtonsProps) {
  return (
    <div className="c-share" role="group" aria-label="ეპიზოდის გაზიარება">
      <span className="c-share__label">გაზიარება:</span>
      {platforms.map((p) => (
        <a
          key={p.key}
          className={`c-share__btn c-share__btn--${p.key}`}
          href={p.href(url, title)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={p.label}
          title={p.label}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            {ICONS[p.key]}
          </svg>
        </a>
      ))}
    </div>
  );
}

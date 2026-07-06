import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import "./SiteHeader.css";

export function SiteHeader() {
  return (
    <header className="c-header">
      <div className="o-container c-header__inner">
        <Link
          href="/"
          className="c-brand"
          aria-label="Life with Louie · ლუი ანდერსონი — მთავარი"
        >
          <span className="c-brand__logo" aria-hidden="true">
            <img src="/logo.png" alt="" width={42} height={42} />
          </span>
          <span className="c-brand__names">
            <span className="c-brand__en">LIFE WITH LOUIE</span>
            <span className="c-brand__ka">ლუი ანდერსონი</span>
          </span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}

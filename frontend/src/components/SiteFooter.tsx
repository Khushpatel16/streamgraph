import { Link } from "react-router-dom";
import { siteConfig } from "../config/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="logo">
            Stream<span className="logo-accent">Graph</span>
          </span>
          <p>{siteConfig.tagline}</p>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <Link to="/about">About</Link>
          <Link to="/browse">Genres</Link>
          <Link to="/profiles">Profiles</Link>
          <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
        <p className="footer-meta">
          Netflix DGS · Apollo Federation · React · Kotlin · MIT License
        </p>
      </div>
    </footer>
  );
}

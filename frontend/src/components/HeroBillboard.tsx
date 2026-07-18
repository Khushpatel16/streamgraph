import { Link } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import { getPlaybackProgress } from "../lib/storage";
import type { Title } from "../types";
import { scorePct } from "../lib/format";
import { WatchlistButton } from "./WatchlistButton";

function genreSlug(genre: string) {
  return encodeURIComponent(genre);
}

export function HeroBillboard({
  title,
  onSelect,
}: {
  title: Title;
  onSelect: (id: string) => void;
}) {
  const { profileId } = useProfile();
  const saved = getPlaybackProgress(profileId, title.id);
  const resume =
    saved && saved.duration > 0 && saved.elapsed / saved.duration < 0.95;

  return (
    <section
      className="hero"
      style={{
        backgroundImage: title.backdropUrl
          ? `url(${title.backdropUrl})`
          : undefined,
      }}
    >
      <div className="hero-atmosphere" aria-hidden />
      <div className="hero-scrim" />
      <div className="hero-content reveal">
        <p className="brand-mark">StreamGraph</p>
        <div className="hero-kicker">Trending signal · live</div>
        <h1 className="hero-title">{title.name}</h1>
        <div className="hero-meta">
          {title.year && <span>{title.year}</span>}
          {title.genres?.slice(0, 3).map((g) => (
            <Link key={g} className="pill pill-link" to={`/genre/${genreSlug(g)}`}>
              {g}
            </Link>
          ))}
          {typeof title.personalizedScore === "number" &&
            title.personalizedScore > 0 && (
              <span className="match">{scorePct(title.personalizedScore)}</span>
            )}
        </div>
        {title.overview && <p className="hero-overview">{title.overview}</p>}
        <div className="cta-row">
          <Link className="btn-play" to={`/watch/${title.id}`}>
            {resume ? "▶ Resume" : "▶ Play"}
          </Link>
          <WatchlistButton titleId={title.id} variant="solid" />
          <button
            className="btn-ghost"
            type="button"
            onClick={() => onSelect(title.id)}
          >
            More info
          </button>
        </div>
      </div>
    </section>
  );
}

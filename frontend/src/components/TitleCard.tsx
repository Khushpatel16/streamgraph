import type { Title } from "../types";
import { runtime, scorePct } from "../lib/format";

export function TitleCard({
  title,
  reasons,
  progress,
  onSelect,
}: {
  title: Title;
  reasons?: string[];
  /** 0–1 watch progress for continue-watching rows */
  progress?: number;
  onSelect: (id: string) => void;
}) {
  const pct = progress != null ? Math.round(progress * 100) : null;

  return (
    <button className="card" type="button" onClick={() => onSelect(title.id)}>
      <div className="card-poster">
        {title.posterUrl ? (
          <img src={title.posterUrl} alt="" loading="lazy" />
        ) : (
          <div className="card-noposter">{title.name}</div>
        )}
        {typeof title.personalizedScore === "number" &&
          title.personalizedScore > 0 && (
            <span className="card-score">{scorePct(title.personalizedScore)}</span>
          )}
        {pct != null && pct > 0 && pct < 95 && (
          <div className="card-progress" aria-label={`${pct}% watched`}>
            <span style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>
      <div className="card-hover">
        <div className="card-hover-title">{title.name}</div>
        <div className="card-meta">
          {title.year && <span>{title.year}</span>}
          {title.maturityRating && (
            <span className="pill">{title.maturityRating}</span>
          )}
          {title.runtimeMinutes ? <span>{runtime(title.runtimeMinutes)}</span> : null}
          {typeof title.voteAverage === "number" && (
            <span>★ {title.voteAverage.toFixed(1)}</span>
          )}
          {pct != null && pct > 0 && <span>{pct}% watched</span>}
        </div>
        {title.genres?.length ? (
          <div className="card-genres">{title.genres.slice(0, 3).join(" · ")}</div>
        ) : null}
        {reasons?.length ? <div className="card-reason">{reasons[0]}</div> : null}
      </div>
    </button>
  );
}

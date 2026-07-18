import { Link } from "react-router-dom";

/** Simulated episode list for series — demo UI only. */
export function EpisodeList({
  titleId,
  titleName,
  seasons = 1,
  episodesPerSeason = 6,
}: {
  titleId: string;
  titleName: string;
  seasons?: number;
  episodesPerSeason?: number;
}) {
  const eps: { label: string; id: string }[] = [];
  for (let s = 1; s <= seasons; s++) {
    for (let e = 1; e <= episodesPerSeason; e++) {
      eps.push({
        label: `S${s} E${e}`,
        id: `${titleId}-s${s}e${e}`,
      });
    }
  }

  return (
    <section className="episodes">
      <h2 className="row-title">Episodes · simulated</h2>
      <p className="page-sub episode-sub">
        Demo season picker for <strong>{titleName}</strong> — playback uses the same
        title entity.
      </p>
      <div className="episode-grid">
        {eps.slice(0, 12).map((ep, i) => (
          <Link
            key={ep.id}
            className="episode-card"
            to={`/watch/${titleId}?ep=${encodeURIComponent(ep.label)}`}
          >
            <span className="episode-num">{ep.label}</span>
            <span className="episode-name">
              {i === 0 ? "Pilot" : `Chapter ${i + 1}`}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

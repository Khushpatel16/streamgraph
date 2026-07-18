import type { Title } from "../types";
import { CopyEntityId } from "./CopyEntityId";

export function TitleMetadata({ title }: { title: Title }) {
  const keywords = title.keywords ?? [];
  const lang = title.originalLanguage?.toUpperCase();

  return (
    <section className="title-metadata">
      <h2 className="row-title">Catalog metadata</h2>
      <p className="page-sub metadata-sub">
        Fields owned by the <strong>catalog</strong> subgraph — distinct from
        recommendation extensions like <code>personalizedScore</code>.
      </p>
      <dl className="metadata-grid">
        {typeof title.voteCount === "number" && (
          <>
            <dt>Vote count</dt>
            <dd>{title.voteCount.toLocaleString()}</dd>
          </>
        )}
        {typeof title.popularity === "number" && (
          <>
            <dt>Popularity</dt>
            <dd>{title.popularity.toFixed(1)}</dd>
          </>
        )}
        {lang && (
          <>
            <dt>Language</dt>
            <dd>{lang}</dd>
          </>
        )}
        {typeof title.tmdbId === "number" && (
          <>
            <dt>TMDB ID</dt>
            <dd>{title.tmdbId}</dd>
          </>
        )}
      </dl>
      {keywords.length > 0 && (
        <div className="metadata-keywords">
          {keywords.slice(0, 12).map((k) => (
            <span key={k} className="chip chip-keyword">
              {k}
            </span>
          ))}
        </div>
      )}
      <CopyEntityId id={title.id} label="Title @key" />
    </section>
  );
}

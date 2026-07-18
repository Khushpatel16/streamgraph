import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { GENRES_QUERY, TITLES_FILTER_QUERY } from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import { TitleCard } from "../components/TitleCard";
import { applyKidsFilter } from "../components/KidsBanner";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { Title, TitleType } from "../types";

function genreSlug(genre: string) {
  return encodeURIComponent(genre);
}

type Tab = "genres" | "movies" | "shows";

export function BrowsePage() {
  useDocumentTitle("Browse · StreamGraph");
  const navigate = useNavigate();
  const { profileId, currentProfile } = useProfile();
  const [tab, setTab] = useState<Tab>("genres");

  const { data: genreData, loading: genresLoading } = useQuery<{ genres: string[] }>(
    GENRES_QUERY,
  );
  const genres = genreData?.genres ?? [];

  const typeFilter: TitleType | null =
    tab === "movies" ? "MOVIE" : tab === "shows" ? "SHOW" : null;

  const { data: titlesData, loading: titlesLoading } = useQuery<{ titles: Title[] }>(
    TITLES_FILTER_QUERY,
    {
      variables: { type: typeFilter, profileId },
      skip: tab === "genres",
    },
  );

  const titles = applyKidsFilter(titlesData?.titles ?? [], currentProfile?.isKids);

  return (
    <main className="page browse-page">
      <header className="page-head reveal">
        <p className="brand-mark">StreamGraph</p>
        <h1>Browse</h1>
        <p className="page-sub">
          Genres from the catalog subgraph, or filter the full catalog by type.
        </p>
        <div className="browse-tabs" role="tablist">
          {(
            [
              ["genres", "Genres"],
              ["movies", "Movies"],
              ["shows", "Series"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`browse-tab ${tab === id ? "active" : ""}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {tab === "genres" ? (
        genresLoading && !genres.length ? (
          <div className="genre-grid skeleton-grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="skeleton genre-tile-skeleton" />
            ))}
          </div>
        ) : (
          <div className="genre-grid">
            {genres.map((g) => (
              <Link key={g} className="genre-tile" to={`/genre/${genreSlug(g)}`}>
                <span className="genre-tile-name">{g}</span>
                <span className="genre-tile-cta">Explore →</span>
              </Link>
            ))}
          </div>
        )
      ) : titlesLoading && !titles.length ? (
        <div className="card-grid skeleton-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton card-skeleton" />
          ))}
        </div>
      ) : (
        <div className="card-grid">
          {titles.map((t) => (
            <TitleCard key={t.id} title={t} onSelect={(id) => navigate(`/title/${id}`)} />
          ))}
        </div>
      )}
    </main>
  );
}

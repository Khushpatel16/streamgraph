import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { SEARCH_QUERY } from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import type { NlSearchResult } from "../types";
import { ParsedIntent } from "../components/ParsedIntent";
import { TitleCard } from "../components/TitleCard";
import { SkeletonGrid } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { applyKidsFilter, KidsBanner } from "../components/KidsBanner";
import { getRecentSearches, pushRecentSearch } from "../lib/storage";

export function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const navigate = useNavigate();
  const { profileId, currentProfile } = useProfile();
  const [debounced, setDebounced] = useState(query);
  const recentSearches = getRecentSearches();

  useDocumentTitle(query ? `Search: ${query} · StreamGraph` : "Search · StreamGraph");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 450);
    return () => clearTimeout(t);
  }, [query]);

  const { data, loading } = useQuery<{ search: NlSearchResult }>(SEARCH_QUERY, {
    variables: { q: debounced, profileId },
    skip: debounced.trim().length === 0,
  });

  useEffect(() => {
    if (data?.search?.results?.length) pushRecentSearch(debounced);
  }, [data, debounced]);

  if (!query.trim()) {
    return (
      <main className="page search-page">
        <header className="page-head reveal">
          <h1>Search</h1>
          <p className="page-sub">
            Natural language works without Anthropic — try mood, decade, or runtime.
          </p>
        </header>
        {recentSearches.length > 0 && (
          <section className="recent-searches">
            <h2 className="row-title">Recent searches</h2>
            <div className="genre-chips">
              {recentSearches.map((s) => (
                <Link
                  key={s}
                  className="chip"
                  to={`/search?q=${encodeURIComponent(s)}`}
                >
                  {s}
                </Link>
              ))}
            </div>
          </section>
        )}
        <EmptyState
          title="Start typing in the nav bar"
          body="Press / to focus search from anywhere."
          actionLabel="Back to browse"
          actionTo="/"
        />
      </main>
    );
  }

  return (
    <main className="page search-page">
      <KidsBanner />
      <div className="search-head reveal">
        <h1>
          Results for <span className="search-q">“{query}”</span>
        </h1>
        {loading && <span className="search-loading">parsing intent…</span>}
      </div>

      {data?.search?.intent && <ParsedIntent intent={data.search.intent} />}

      {loading && !data ? (
        <SkeletonGrid />
      ) : (
        <div className="grid">
          {applyKidsFilter(data?.search?.results ?? [], currentProfile?.isKids).map(
            (t) => (
              <TitleCard
                key={t.id}
                title={t}
                onSelect={(id) => navigate(`/title/${id}`)}
              />
            ),
          )}
        </div>
      )}

      {data && data.search.results.length === 0 && (
        <EmptyState
          title="No matches"
          body="Try broader genres, decades, or drop the runtime filter."
          actionLabel="Clear search"
          actionTo="/"
        />
      )}
    </main>
  );
}

import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { FILTER_TITLES_QUERY } from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import { TitleCard } from "../components/TitleCard";
import { SkeletonGrid } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { applyKidsFilter, KidsBanner } from "../components/KidsBanner";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import {
  filterLabel,
  parseFilterSearchParams,
} from "../lib/filterUrl";

export function FilterPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { profileId, currentProfile } = useProfile();
  const filter = useMemo(() => parseFilterSearchParams(params), [params]);
  const label = filterLabel(filter);

  useDocumentTitle(`${label} · StreamGraph`);

  const { data, loading } = useQuery<{ titles: import("../types").Title[] }>(
    FILTER_TITLES_QUERY,
    {
      variables: {
        profileId,
        type: filter.type ?? null,
        genres: filter.genres.length ? filter.genres : null,
        yearMin: filter.yearMin ?? null,
        yearMax: filter.yearMax ?? null,
        runtimeMaxMinutes: filter.runtimeMaxMinutes ?? null,
        minVoteAverage: filter.minVoteAverage ?? null,
      },
    },
  );

  const titles = applyKidsFilter(data?.titles ?? [], currentProfile?.isKids);

  return (
    <main className="page filter-page">
      <KidsBanner />
      <header className="page-head reveal">
        <p className="brand-mark">StreamGraph</p>
        <h1>Filtered catalog</h1>
        <p className="page-sub">
          Structured <code>titles(filter: TitleFilter)</code> query — no NL parser.
        </p>
        <p className="filter-summary">{label}</p>
      </header>

      {loading && !data ? (
        <SkeletonGrid />
      ) : titles.length ? (
        <div className="grid">
          {titles.map((t) => (
            <TitleCard
              key={t.id}
              title={t}
              onSelect={(id) => navigate(`/title/${id}`)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No titles match"
          body="Try removing filters or browse genres instead."
          actionLabel="Browse genres"
          actionTo="/browse"
        />
      )}
    </main>
  );
}

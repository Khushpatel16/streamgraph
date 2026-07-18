import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { GENRE_TITLES_QUERY } from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import { applyKidsFilter, KidsBanner } from "../components/KidsBanner";
import { usePageMeta } from "../hooks/usePageMeta";
import { TitleCard } from "../components/TitleCard";
import { SkeletonGrid } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";

export function GenrePage() {
  const { genre = "" } = useParams();
  const name = decodeURIComponent(genre);
  const navigate = useNavigate();
  const { profileId, currentProfile } = useProfile();

  const { data, loading } = useQuery<{ titlesByGenre: import("../types").Title[] }>(
    GENRE_TITLES_QUERY,
    { variables: { genre: name, profileId }, skip: !name },
  );

  usePageMeta({ title: `${name} · StreamGraph`, path: `/genre/${genre}` });
  const titles = applyKidsFilter(data?.titlesByGenre ?? [], currentProfile?.isKids);

  return (
    <main className="page genre-page">
      <KidsBanner />
      <header className="page-head reveal">
        <Link to="/browse" className="back-link">
          ← All genres
        </Link>
        <p className="brand-mark">StreamGraph</p>
        <h1>{name}</h1>
        <p className="page-sub">
          {loading ? "Loading…" : `${titles.length} titles in this genre`}
        </p>
      </header>

      {loading && !titles.length ? (
        <SkeletonGrid />
      ) : titles.length === 0 ? (
        <EmptyState
          title="No titles here"
          body="This genre has no matches in the current catalog snapshot."
          actionLabel="Browse all genres"
          actionTo="/browse"
        />
      ) : (
        <div className="grid">
          {titles.map((t) => (
            <TitleCard
              key={t.id}
              title={t}
              onSelect={(id) => navigate(`/title/${id}`)}
            />
          ))}
        </div>
      )}
    </main>
  );
}

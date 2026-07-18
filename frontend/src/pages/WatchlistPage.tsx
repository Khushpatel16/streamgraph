import { useNavigate } from "react-router-dom";
import { useWatchlist } from "../hooks/useWatchlist";
import { useProfile } from "../context/ProfileContext";
import { TitleCard } from "../components/TitleCard";
import { SkeletonGrid } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";

export function WatchlistPage() {
  const navigate = useNavigate();
  const { currentProfile } = useProfile();
  const { titles, loading } = useWatchlist();

  return (
    <main className="page list-page">
      <header className="page-head reveal">
        <p className="brand-mark">StreamGraph</p>
        <h1>My List</h1>
        <p className="page-sub">
          Saved for {currentProfile?.name ?? "your profile"} — stitched from the
          profiles subgraph via Title @key.
        </p>
      </header>

      {loading && titles.length === 0 ? (
        <SkeletonGrid />
      ) : titles.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          body="Add titles from any detail page — mutations live on the profiles subgraph."
          actionLabel="Browse catalog"
          actionTo="/"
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

import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { PROFILE_STATS_QUERY } from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { initials } from "../lib/format";

export function ProfileGatePage() {
  const { profiles, setProfileId, loading } = useProfile();
  const { data } = useQuery<{
    profiles: {
      id: string;
      viewingHistory: { titleId: string }[];
      watchlist: { id: string }[];
    }[];
  }>(PROFILE_STATS_QUERY);
  const navigate = useNavigate();

  const statsById = new Map(
    data?.profiles?.map((p) => [
      p.id,
      {
        history: p.viewingHistory?.length ?? 0,
        list: p.watchlist?.length ?? 0,
      },
    ]) ?? [],
  );

  usePageMeta({
    title: "Who's watching? · StreamGraph",
    description:
      "Pick a viewer profile — each has distinct taste data in the federated supergraph.",
    path: "/profiles",
  });

  const choose = (id: string) => {
    setProfileId(id);
    sessionStorage.setItem("sg.session", "1");
    navigate("/");
  };

  return (
    <main className="profile-gate">
      <div className="profile-gate-inner reveal">
        <p className="brand-mark">StreamGraph</p>
        <h1>Who&apos;s watching?</h1>
        <p className="page-sub">
          Six synthetic profiles with distinct viewing history, watchlists, and
          recommendations — all stitched via GraphQL Federation.
        </p>

        {loading && !profiles.length ? (
          <div className="profile-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton profile-card-skeleton" />
            ))}
          </div>
        ) : (
          <div className="profile-grid">
            {profiles.map((p) => {
              const stats = statsById.get(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  className="profile-card"
                  onClick={() => choose(p.id)}
                >
                  <span
                    className="profile-avatar"
                    style={{ background: p.avatarColor }}
                  >
                    {initials(p.name)}
                  </span>
                  <span className="profile-name">{p.name}</span>
                  {stats && (
                    <span className="profile-stats">
                      {stats.history} watched · {stats.list} saved
                    </span>
                  )}
                  {p.isKids && <span className="profile-tag">Kids</span>}
                </button>
              );
            })}
          </div>
        )}

        <Link to="/about" className="gate-link">
          What is StreamGraph? →
        </Link>
      </div>
    </main>
  );
}

import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { useQuery } from "@apollo/client";
import { DETAIL_QUERY } from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import { WatchlistButton } from "../components/WatchlistButton";
import { ShareButton } from "../components/ShareButton";
import { FederationMap } from "../components/FederationMap";
import { StarRating } from "../components/StarRating";
import { TitleMetadata } from "../components/TitleMetadata";
import { EpisodeList } from "../components/EpisodeList";
import { TitleCard } from "../components/TitleCard";
import { ScrollRow } from "../components/ScrollRow";
import { ErrorState } from "../components/EmptyState";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { pushRecentlyViewed, getPlaybackProgress } from "../lib/storage";
import { runtime, scorePct } from "../lib/format";
import type { Title } from "../types";

function genreSlug(genre: string) {
  return encodeURIComponent(genre);
}

export function TitlePage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { profileId } = useProfile();
  const { data, loading, error, refetch } = useQuery<{
    title: Title | null;
    profile: {
      watchlist: { id: string }[];
      viewingHistory: { titleId: string; completion: number; rating?: number | null }[];
    } | null;
  }>(DETAIL_QUERY, {
    variables: { id, profileId },
    skip: !id,
  });

  const t = data?.title;
  useDocumentTitle(t ? `${t.name} · StreamGraph` : "StreamGraph");

  useEffect(() => {
    if (!t) return;
    pushRecentlyViewed(profileId, {
      id: t.id,
      name: t.name,
      posterUrl: t.posterUrl,
    });
  }, [t, profileId]);

  const saved = t ? getPlaybackProgress(profileId, t.id) : null;
  const serverEvent = data?.profile?.viewingHistory?.find((e) => e.titleId === id);
  const serverRating = serverEvent?.rating;
  const resume =
    saved && saved.duration > 0 && saved.elapsed / saved.duration < 0.95;

  if (error && !t) {
    return (
      <main className="page">
        <ErrorState
          title="Couldn’t load this title"
          detail={error.message}
          onRetry={() => void refetch()}
        />
      </main>
    );
  }

  if (loading && !t) {
    return (
      <main className="page title-page">
        <div className="title-hero skeleton-hero">
          <div className="hero-scrim" />
        </div>
      </main>
    );
  }

  if (!t) {
    return (
      <main className="page">
        <ErrorState
          title="Title not found"
          detail="That id isn’t in the catalog snapshot."
          onRetry={() => navigate("/")}
        />
      </main>
    );
  }

  return (
    <main className="page title-page">
      <section
        className="title-hero"
        style={{
          backgroundImage: t.backdropUrl ? `url(${t.backdropUrl})` : undefined,
        }}
      >
        <div className="hero-scrim" />
        <div className="title-hero-content reveal">
          <Link to="/" className="back-link">
            ← Browse
          </Link>
          <p className="brand-mark">StreamGraph</p>
          <h1 className="title-hero-name">{t.name}</h1>
          <div className="hero-meta">
            {t.year && <span>{t.year}</span>}
            {t.maturityRating && <span className="pill">{t.maturityRating}</span>}
            {t.runtimeMinutes ? <span>{runtime(t.runtimeMinutes)}</span> : null}
            {typeof t.voteAverage === "number" && (
              <span>★ {t.voteAverage.toFixed(1)}</span>
            )}
            {typeof t.personalizedScore === "number" &&
              t.personalizedScore > 0 && (
                <span className="match">{scorePct(t.personalizedScore)}</span>
              )}
            <span className="pill subtle">
              {t.type === "SHOW" ? "Series" : "Film"}
            </span>
            {typeof t.trendingViews === "number" && (
              <span className="pill subtle">{t.trendingViews.toLocaleString()} views</span>
            )}
          </div>
          {t.tagline && <p className="modal-tagline">“{t.tagline}”</p>}
          {t.overview && <p className="hero-overview">{t.overview}</p>}
          <div className="cta-row">
            <Link className="btn-play" to={`/watch/${t.id}`}>
              {resume ? "▶ Resume" : "▶ Play"}
            </Link>
            <WatchlistButton titleId={t.id} variant="solid" />
            <ShareButton titleId={t.id} titleName={t.name} />
          </div>
          <StarRating titleId={t.id} serverRating={serverRating} />
        </div>
      </section>

      <div className="title-body">
        {t.genres?.length ? (
          <div className="modal-genres">
            {t.genres.map((g) => (
              <Link key={g} className="chip chip-genre" to={`/genre/${genreSlug(g)}`}>
                {g}
              </Link>
            ))}
          </div>
        ) : null}

        <FederationMap title={t} />

        <TitleMetadata title={t} />

        {t.type === "SHOW" ? (
          <EpisodeList titleId={t.id} titleName={t.name} />
        ) : null}

        {t.becauseYouWatched?.recommendations?.length ? (
          <ScrollRow title={t.becauseYouWatched.reason}>
            {t.becauseYouWatched.recommendations.map((r) => (
              <TitleCard
                key={r.id}
                title={r}
                onSelect={(next) => navigate(`/title/${next}`)}
              />
            ))}
          </ScrollRow>
        ) : null}
      </div>
    </main>
  );
}

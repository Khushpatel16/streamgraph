import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { HOME_QUERY } from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import { HeroBillboard } from "../components/HeroBillboard";
import { Row } from "../components/Row";
import { TrendingRail } from "../components/TrendingRail";
import { GenreRail } from "../components/GenreRail";
import { RecentlyViewedRow } from "../components/RecentlyViewedRow";
import { KidsBanner, filterHomeData } from "../components/KidsBanner";
import { HomeStatsStrip } from "../components/HomeStatsStrip";
import { SkeletonHero, SkeletonRow } from "../components/Skeleton";
import { ErrorState } from "../components/EmptyState";
import { endpoints } from "../apollo/client";
import { usePageMeta } from "../hooks/usePageMeta";
import type { CatalogRow, ScoredTitle, Title, ViewingEvent } from "../types";

interface HomeData {
  rows: CatalogRow[];
  recommendedForYou: ScoredTitle[];
  trending: Title[];
  profile: {
    viewingHistory: ViewingEvent[];
    watchlist: Title[];
  } | null;
}

export function HomePage() {
  usePageMeta({
    title: "StreamGraph — federated streaming catalog",
    description:
      "Browse a cinematic catalog powered by Apollo Federation, Netflix DGS, and live GraphQL subscriptions.",
    path: "/",
  });

  const { profileId, currentProfile } = useProfile();
  const navigate = useNavigate();
  const { data: raw, loading, error, refetch } = useQuery<HomeData>(HOME_QUERY, {
    variables: { profileId },
  });

  const data = useMemo(
    () => (raw ? filterHomeData(raw, currentProfile?.isKids) : raw),
    [raw, currentProfile?.isKids],
  );

  const openTitle = (id: string) => navigate(`/title/${id}`);
  const hero = data?.trending?.[0] ?? data?.rows?.[0]?.titles?.[0];
  const continueItems =
    data?.profile?.viewingHistory
      ?.filter((v) => v.completion < 0.95)
      .map((v) => ({ title: v.title, progress: v.completion })) ?? [];
  const myList = data?.profile?.watchlist ?? [];

  if (error && !data) {
    return (
      <main className="home">
        <ErrorState
          title="Supergraph unreachable"
          detail={`Is the router running at ${endpoints.ROUTER_URL}?`}
          onRetry={() => void refetch()}
        />
      </main>
    );
  }

  return (
    <main className="home">
      <KidsBanner />
      <HomeStatsStrip />
      {loading && !data ? (
        <>
          <SkeletonHero />
          <div className="rows">
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </div>
        </>
      ) : (
        <>
          {hero && <HeroBillboard title={hero} onSelect={openTitle} />}
          <div className="rows">
            <GenreRail />
            <TrendingRail onSelect={openTitle} />
            <RecentlyViewedRow onSelect={openTitle} />
            {myList.length > 0 && (
              <Row title="My List" titles={myList} onSelect={openTitle} />
            )}
            {data?.recommendedForYou?.length ? (
              <Row
                title="Top picks for you"
                scored={data.recommendedForYou}
                onSelect={openTitle}
              />
            ) : null}
            {continueItems.length > 0 && (
              <Row
                title="Continue watching"
                items={continueItems}
                onSelect={openTitle}
              />
            )}
            {data?.rows?.map((r) => (
              <Row
                key={r.id}
                title={r.title}
                titles={r.titles}
                onSelect={openTitle}
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}

import { Link } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import { filterKidsSafe } from "../lib/kids";
import type { CatalogRow, ScoredTitle, Title, ViewingEvent } from "../types";

export function KidsBanner() {
  const { currentProfile } = useProfile();
  if (!currentProfile?.isKids) return null;

  return (
    <div className="kids-banner" role="status">
      Kids profile — showing G &amp; PG titles only.{" "}
      <Link to="/profiles">Switch profile</Link>
    </div>
  );
}

export function applyKidsFilter<T extends Title>(
  titles: T[],
  isKids: boolean | undefined,
): T[] {
  return isKids ? filterKidsSafe(titles) : titles;
}

export function filterHomeData(
  data: {
    rows: CatalogRow[];
    recommendedForYou: ScoredTitle[];
    trending: Title[];
    profile: {
      viewingHistory: ViewingEvent[];
      watchlist: Title[];
    } | null;
  },
  isKids: boolean | undefined,
) {
  if (!isKids) return data;
  return {
    ...data,
    rows: data.rows.map((r) => ({
      ...r,
      titles: filterKidsSafe(r.titles),
    })),
    recommendedForYou: data.recommendedForYou
      .map((s) => ({ ...s, title: s.title }))
      .filter((s) => filterKidsSafe([s.title]).length > 0),
    trending: filterKidsSafe(data.trending),
    profile: data.profile
      ? {
          ...data.profile,
          watchlist: filterKidsSafe(data.profile.watchlist),
          viewingHistory: data.profile.viewingHistory.filter((v) =>
            filterKidsSafe([v.title]).length > 0,
          ),
        }
      : null,
  };
}

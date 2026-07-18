import { useMemo } from "react";
import { useSubscription } from "@apollo/client";
import { TRENDING_SUBSCRIPTION } from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import { endpoints } from "../apollo/client";
import { filterKidsSafe } from "../lib/kids";
import type { TrendingEntry } from "../types";
import { fmtViews } from "../lib/format";
import { ScrollRow } from "./ScrollRow";

function Delta({ delta }: { delta: number }) {
  if (delta > 0) return <span className="delta up">▲ {delta}</span>;
  if (delta < 0) return <span className="delta down">▼ {Math.abs(delta)}</span>;
  return <span className="delta flat">—</span>;
}

export function TrendingRail({ onSelect }: { onSelect: (id: string) => void }) {
  const { currentProfile } = useProfile();
  const { data, error } = useSubscription<{ trendingNow: TrendingEntry[] }>(
    TRENDING_SUBSCRIPTION,
    { variables: { limit: 10 } },
  );

  const entries = useMemo(() => {
    const list = data?.trendingNow ?? [];
    if (!currentProfile?.isKids) return list;
    return list.filter((e) => filterKidsSafe([e.title as { maturityRating?: string }]).length > 0);
  }, [data, currentProfile?.isKids]);

  if (error) {
    return (
      <section className="row trending">
        <h2 className="row-title">
          <span className="live-dot" /> Trending now
        </h2>
        <div className="state-msg small">
          Live feed offline — catalog WS at <code>{endpoints.TRENDING_WS_URL}</code>.
        </div>
      </section>
    );
  }

  return (
    <ScrollRow
      title={
        <>
          <span className="live-dot" /> Trending now
          <span className="live-label">live · GraphQL subscription</span>
        </>
      }
    >
      {entries.map((e) => (
        <button
          key={e.title.id}
          className="trend-card"
          type="button"
          onClick={() => onSelect(e.title.id)}
        >
          <div className="trend-rank">{e.rank}</div>
          <div className="trend-poster">
            {e.title.posterUrl ? (
              <img src={e.title.posterUrl} alt="" />
            ) : (
              <div className="card-noposter">{e.title.name}</div>
            )}
          </div>
          <div className="trend-info">
            <div className="trend-name">{e.title.name}</div>
            <div className="trend-views">{fmtViews(e.views)} views</div>
            <Delta delta={e.deltaRank} />
          </div>
        </button>
      ))}
      {entries.length === 0 && (
        <div className="state-msg small">Connecting to live feed…</div>
      )}
    </ScrollRow>
  );
}

import { useQuery } from "@apollo/client";
import { CATALOG_STATS_QUERY } from "../graphql/queries";
import { siteConfig } from "../config/site";

export function HomeStatsStrip() {
  const { data } = useQuery<{ genres: string[]; titles: { id: string }[] }>(
    CATALOG_STATS_QUERY,
  );
  const genreCount = data?.genres?.length ?? "…";
  const titleCount = data?.titles?.length ?? "…";

  return (
    <div className="stats-strip" role="status">
      <span>
        <strong>{titleCount}</strong> titles
      </span>
      <span className="stats-dot" />
      <span>
        <strong>{genreCount}</strong> genres
      </span>
      <span className="stats-dot" />
      <span>
        <strong>{siteConfig.subgraphCount}</strong> subgraphs
      </span>
      <span className="stats-dot" />
      <span>1 supergraph</span>
    </div>
  );
}

import { useQuery } from "@apollo/client";
import { OPS_QUERY } from "../graphql/queries";
import type { SubgraphHealth } from "../types";

export function NetworkStatus() {
  const { data, loading, error } = useQuery<{ systemHealth: SubgraphHealth[] }>(OPS_QUERY, {
    pollInterval: 15000,
    fetchPolicy: "no-cache",
  });

  if (loading && !data) {
    return <span className="net-status checking" title="Checking supergraph">◌</span>;
  }

  const up =
    !error &&
    data?.systemHealth?.every((h) => h.status === "UP") !== false;

  return (
    <span
      className={`net-status ${up ? "up" : "down"}`}
      title={up ? "Supergraph reachable" : "Supergraph degraded or offline"}
      aria-label={up ? "Supergraph online" : "Supergraph offline"}
    />
  );
}

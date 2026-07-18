import { useState } from "react";
import { useQuery } from "@apollo/client";
import { OPS_QUERY } from "../graphql/queries";
import { endpoints } from "../apollo/client";
import { useToast } from "../context/ToastContext";
import { useQueryLog } from "../hooks/useQueryLog";
import type { RecoHealth, SubgraphHealth } from "../types";

const SAMPLE_QUERY = `query Home($profileId: ID!) {
  trending(limit: 3) { id name }
  profile(id: $profileId) {
    watchlist { id name }
    viewingHistory { completion rating title { name } }
  }
  recommendedForYou(profileId: $profileId, limit: 3) {
    score
    title { name personalizedScore(profileId: $profileId) }
  }
}

mutation RecordProgress($profileId: ID!, $titleId: ID!) {
  recordViewingProgress(profileId: $profileId, titleId: $titleId, completion: 0.5) {
    id
    viewingHistory { titleId completion }
  }
}`;

export function OpsPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const queryLog = useQueryLog();
  const [copied, setCopied] = useState(false);
  const { data } = useQuery<{
    systemHealth: SubgraphHealth[];
    recommendationHealth: RecoHealth;
  }>(OPS_QUERY, {
    pollInterval: open ? 3000 : 0,
    skip: !open,
    fetchPolicy: "no-cache",
  });

  if (!open) return null;

  const maxLat = Math.max(
    50,
    ...(data?.systemHealth?.map((h) => h.latencyMs) ?? [50]),
  );

  const copyQuery = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_QUERY);
      setCopied(true);
      toast("Sample query copied", "success");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Copy failed", "error");
    }
  };

  return (
    <aside className="ops-panel">
      <div className="ops-header">
        <h3>◈ Supergraph Ops</h3>
        <button type="button" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="ops-section">
        <div className="ops-label">Per-service health &amp; latency</div>
        {data?.systemHealth?.map((h) => (
          <div key={h.name} className="ops-row">
            <span className={`ops-dot ${h.status === "UP" ? "up" : "down"}`} />
            <span className="ops-name">{h.name}</span>
            <span className="ops-bar">
              <span
                className="ops-bar-fill"
                style={{ width: `${Math.min(100, (h.latencyMs / maxLat) * 100)}%` }}
              />
            </span>
            <span className="ops-ms">{h.latencyMs.toFixed(0)}ms</span>
          </div>
        ))}
        {!data && <div className="state-msg small">probing services…</div>}
      </div>

      {data?.recommendationHealth && (
        <div className="ops-section">
          <div className="ops-label">Recommendations resilience</div>
          <div className="ops-kv">
            <span>Circuit</span>
            <span
              className={`circuit ${data.recommendationHealth.circuitState.toLowerCase()}`}
            >
              {data.recommendationHealth.circuitState}
            </span>
          </div>
          <div className="ops-kv">
            <span>Mode</span>
            <span>
              {data.recommendationHealth.degraded
                ? "⚠ degraded (fallback)"
                : "✓ healthy"}
            </span>
          </div>
          <div className="ops-kv">
            <span>Last compute</span>
            <span>{data.recommendationHealth.lastComputeMs.toFixed(1)}ms</span>
          </div>
        </div>
      )}

      <div className="ops-section">
        <div className="ops-label">Recent client operations</div>
        {queryLog.length === 0 ? (
          <div className="state-msg small">Navigate the app to populate…</div>
        ) : (
          queryLog.map((q) => (
            <div key={q.id} className="ops-row query-row">
              <span className={`ops-dot ${q.ok ? "up" : "down"}`} />
              <span className="ops-name">{q.name}</span>
              <span className="ops-ms">{q.ms.toFixed(0)}ms</span>
            </div>
          ))
        )}
      </div>

      <div className="ops-section">
        <div className="ops-label">Sample federated query</div>
        <pre className="ops-query">{SAMPLE_QUERY}</pre>
        <div className="cta-row">
          <button type="button" className="btn-ghost compact" onClick={() => void copyQuery()}>
            {copied ? "✓ Copied" : "Copy query"}
          </button>
          <a
            className="btn-ghost compact"
            href={endpoints.ROUTER_URL}
            target="_blank"
            rel="noreferrer"
          >
            Open Sandbox
          </a>
        </div>
      </div>

      <div className="ops-foot">
        Queries &amp; watchlist mutations → Apollo Router ({endpoints.ROUTER_URL}).
        Trending subscriptions → catalog WS directly. Metrics at{" "}
        <code>router :9090/metrics</code>.
      </div>
    </aside>
  );
}

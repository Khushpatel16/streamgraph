# Architecture

StreamGraph is a Netflix-style streaming catalog backed by a **federated GraphQL
supergraph**. Three independent Netflix DGS subgraphs are composed behind an
Apollo Router; a React frontend consumes the supergraph.

```mermaid
flowchart TB
  FE["React + TypeScript frontend<br/>(Vercel)"]

  FE -->|"GraphQL over HTTP — all queries"| R
  FE -. "graphql-transport-ws — Trending subscription<br/>(direct to catalog; router subscriptions are Enterprise)" .-> C

  R["<b>Apollo Router</b> — the supergraph gateway<br/>:4000 GraphQL/Sandbox · :9090 /metrics · :8088 /health"]

  R -->|query plan → catalog| C
  R -->|query plan → profiles| P
  R -->|"_entities (Title refs)"| RC

  subgraph DGS["Netflix DGS subgraphs · Kotlin + Spring Boot"]
    C["<b>catalog</b> :8081<br/>owns <b>Title</b> @key(id)<br/>NL search · trending producer + WS"]
    P["<b>profiles</b> :8082<br/>owns <b>Profile</b> @key(id)<br/>viewing history · watchlist mutations · references Title"]
    RC["<b>recommendations</b> :8083<br/>extends <b>Title</b>: personalizedScore,<br/>becauseYouWatched · resilience4j"]
  end

  C -->|"Messages API (structured output)"| LLM["Claude — NL→filter"]
  TMDB["TMDB API"] -->|build-time pipeline| DATA[("Cached snapshot:<br/>titles + synthetic profiles/history")]
  C -.-> DATA
  P -.-> DATA
  RC -.-> DATA
```

## The federated `Title` entity

`Title` is the spine of the graph and is resolved across **all three** subgraphs:

| Subgraph | Role for `Title` | Federation directive |
| --- | --- | --- |
| **catalog** | **Owner** — all base metadata + `trendingViews` + entity reference resolver | `type Title @key(fields: "id")` + `@DgsEntityFetcher` |
| **profiles** | **References** it (viewing history, watchlist) but can't resolve it | `type Title @key(fields: "id", resolvable: false)` |
| **recommendations** | **Extends** it with `personalizedScore` + `becauseYouWatched` | `type Title @key(fields: "id")` + field resolvers |

When a query asks for fields that live in different subgraphs, the Apollo Router
builds a query plan, fetches each subgraph's slice, and issues `_entities`
lookups (keyed by `id`) to stitch them into one `Title`.

## One query, three subgraphs

```graphql
query Home($pid: ID!) {
  profile(id: $pid) {                 # profiles subgraph
    name
    viewingHistory {
      completion
      title { name genres }           # ← stitched from catalog
    }
  }
  recommendedForYou(profileId: $pid, limit: 5) {  # recommendations subgraph
    score
    reasons
    title { name posterUrl }          # ← stitched from catalog
  }
  trending(limit: 5) {                # catalog subgraph
    name
    personalizedScore(profileId: $pid)  # ← contributed by recommendations
  }
}
```

That single document hits profiles, catalog, and recommendations, and resolves
the shared `Title` entity across subgraph boundaries — the core federation demo.

## Resilience

The recommendations subgraph wraps every recommender computation in a
**resilience4j circuit breaker + executor timeout**. On repeated timeouts/errors
the breaker trips OPEN and calls short-circuit to a **fallback** (popularity-based
score / empty `becauseYouWatched`), so the supergraph keeps responding instead of
failing. `RECO_FAULT_RATE` injects synthetic latency to demonstrate it; the live
state is exposed via `recommendationHealth` and shown in the ops panel.

## Observability

- Each subgraph: Spring Boot **Actuator** + **Micrometer/Prometheus** (`/actuator/prometheus`).
- Router: Prometheus exporter (`:9090/metrics`) + spec-compliant request tracing.
- `systemHealth` query: server-side per-subgraph latency probe (no browser CORS).
- The frontend **ops panel** polls `systemHealth` + `recommendationHealth`.

## Subscriptions tradeoff

Federated subscriptions through the Apollo Router require a **GraphOS Enterprise**
license. To keep this free and self-contained, the live **Trending now** rail
connects the frontend **directly to the catalog subgraph** over
`graphql-transport-ws` at `/subscriptions`, while all queries go through the
router. A single producer in catalog simulates view-count events and fans the
ranking out to every subscriber via a Reactor replay sink.

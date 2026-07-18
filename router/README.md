# Apollo Router (supergraph gateway)

Composes the three DGS subgraphs into one federated **supergraph** and serves it
to the frontend.

## Compose the supergraph

The router needs a composed `supergraph.graphql`. Generate it from the three
subgraph SDLs (requires the [`rover`](https://www.apollographql.com/docs/rover/getting-started) CLI):

```bash
./compose.sh          # -> writes router/supergraph.graphql
# or: npm install && npm run compose
```

Uses the Apollo `rover` CLI when available; otherwise falls back to local
`@apollo/composition` (`compose.mjs`). `supergraph-config.yaml` pins
`federation_version: =2.9.0` and lists each subgraph's local schema file.
Re-run after any schema change.

## Run locally (without Docker)

```bash
# 1. start the three subgraphs (see each subgraphs/* README / gradlew bootRun)
# 2. compose, then run the router binary against the local subgraphs:
APOLLO_ROUTER_CONFIG_PATH=router.yaml \
APOLLO_ROUTER_SUPERGRAPH_PATH=supergraph.graphql \
./router      # the rover-installed router binary, or `docker compose up router`
```

Endpoints: GraphQL + Sandbox at `:4000`, health at `:8088/health`, Prometheus
metrics at `:9090/metrics`.

## Runtime subgraph URLs

The URLs baked into `supergraph.graphql` are overridden at runtime by
`override_subgraph_url` in `router.yaml`, driven by env vars
(`CATALOG_SUBGRAPH_URL`, `PROFILES_SUBGRAPH_URL`, `RECOMMENDATIONS_SUBGRAPH_URL`).
This is how the same image works under docker-compose (service hostnames),
locally (localhost), and on Render/Fly (internal hostnames).

## Subscriptions note

The live **Trending now** subscription does **not** flow through the router —
federated subscriptions are an Apollo **Enterprise** feature. The frontend
connects directly to the catalog subgraph's `graphql-transport-ws` endpoint
(`/subscriptions`) for the live rail, while all queries/mutations go through the
router. This is a deliberate tradeoff documented in the top-level README.

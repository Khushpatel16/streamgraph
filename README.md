# StreamGraph

[![CI](https://github.com/YOUR_USERNAME/streamgraph/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/streamgraph/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-%3E%3D18-339933?logo=node.js&logoColor=white)
![Kotlin](https://img.shields.io/badge/Kotlin-17-7F52FF?logo=kotlin&logoColor=white)
![GraphQL Federation](https://img.shields.io/badge/GraphQL-Federation-E10098?logo=graphql&logoColor=white)

A deployable, **Netflix-style streaming catalog** backed by a **federated GraphQL
supergraph** — three independent [Netflix DGS](https://netflix.github.io/dgs/)
subgraphs (Kotlin/Spring Boot) composed behind an **Apollo Router**, with a
React + TypeScript browse UI. Ships with a bundled dataset of **real, recognizable
titles** so it runs **keyless out of the box** — add a TMDB key for live data and
real posters, and an Anthropic key for LLM-powered search.

> **Live demo:** Deploy the frontend to [Vercel](https://vercel.com) and backend via [`render.yaml`](render.yaml) — see [Deployment](#deployment).  
> Run `node scripts/setup-github.mjs <username>` after fork, or set `VITE_GITHUB_REPO=you/streamgraph` for portfolio links.

| Surface | Highlights |
|--------|------------|
| **Browse UX** | Hero, rows, genre/movie/series tabs, continue watching, My List |
| **Title page** | Federation map, star ratings (federated), episode picker for series |
| **Filter browse** | `/filter` — structured catalog query; intent chips link here from search |
| **Player** | Simulated stream, resume, seek, episode deep links |
| **Ops** | Subgraph health, circuit breaker, **live query log**, sample federated query |
| **Power user** | `⌘K` command palette, `/` search, `?` shortcuts, network status dot |
| **Profiles** | Who’s watching gate, kids-safe G/PG filter, six federated profiles |

This is, deliberately, **Netflix's actual API architecture**: a federated
supergraph stitched from independently-owned domain subgraphs.

---

## What it demonstrates

- **True Apollo Federation v2** — a shared `Title` entity that is *owned* by one
  subgraph (catalog), *referenced* by another (profiles), and *extended* by a
  third (recommendations), with `@key` directives and reference resolvers. A
  single query stitches all three. See [docs/architecture.md](docs/architecture.md).
- **LLM-powered natural-language search** — `"feel-good 90s sci-fi under 2 hours"`
  is parsed by **Claude** into a typed filter (with a rule-based fallback), and
  the parsed intent is shown in the UI.
- **Real-time "Trending now"** — live view-count events fan out to subscribed
  clients via **GraphQL subscriptions over WebSocket** (a live-updating rail with
  rank movement).
- **Resilience patterns** — resilience4j circuit breaker + timeouts + graceful
  fallbacks on the recommendations subgraph, so the supergraph degrades instead
  of failing.
- **Observability** — Actuator/Prometheus per subgraph, router metrics + tracing,
  and an in-app **ops panel** showing per-subgraph latency and circuit state.
- **Watchlist mutations** — `addToWatchlist` / `removeFromWatchlist` on the
  profiles subgraph, stitched through the router into My List.
- **Viewing mutations** — `recordViewingProgress` / `rateTitle` sync player
  progress and star ratings through the profiles subgraph.
- **Deep links + simulated player** — shareable `/title/:id` routes and a
  cinematic `/watch/:id` demo reel (no real video bytes).
- **Profile gate** — Netflix-style “Who’s watching?” with six federated profiles.
- **Kids-safe mode** — Lil' Stream profile filters to G/PG titles client-side.
- **Genre browse + About** — `/browse`, `/genre/:name`, `/about` architecture page.
- **Command palette** — `⌘/Ctrl+K` to jump anywhere; **query activity** in Ops panel.
- **Browse by type** — filter movies vs series via catalog `titles(filter)`.
- **Local star ratings** and **simulated episode grid** for series titles.

## Portfolio

Presenting this project? See **[docs/PORTFOLIO.md](docs/PORTFOLIO.md)** for demo script,
resume bullets, and GitHub checklist.

## Why GraphQL Federation is how Netflix scales its API

Netflix has hundreds of teams and services. A single monolithic GraphQL schema
would be a coordination bottleneck — every team editing one file, one deploy
cadence, one failure domain. **Federation** lets each domain team own a
**subgraph** (its own schema, repo, and deploy lifecycle) while clients still see
**one unified graph**. The router composes the subgraphs into a supergraph and
plans each query across them. Entities like `Title` can be *owned* by one team
and *extended* by others (here, recommendations adds `personalizedScore` to a
`Title` it doesn't own) — no central schema rewrite required. That independent
ownership + a single client-facing graph is exactly why Netflix built and
open-sourced **DGS**, and why federation is how they scale their API. (DGS is the
authentic choice here; a lighter Apollo-Federation-with-TypeScript alternative
exists, but DGS *is* Netflix's framework.)

---

## Repository layout

```
.
├── subgraphs/
│   ├── catalog/           # DGS: owns Title, NL search, trending producer + WS
│   ├── profiles/          # DGS: owns Profile + viewing history + watchlist mutations
│   └── recommendations/   # DGS: extends Title (scores), resilience4j
├── router/                # Apollo Router config + supergraph composition
├── frontend/              # React + TypeScript UI (routes, My List, player)
├── tools/data-pipeline/   # TMDB fetch + synthetic profiles + sync into subgraphs
├── data/                  # generated snapshot (committed for keyless deploys)
├── docs/architecture.md   # diagram + federation deep-dive
├── render.yaml            # Render Blueprint (backend: router + 3 subgraphs)
├── deploy/fly.example.toml
└── docker-compose.yml     # local: router + 3 subgraphs + frontend
```

## Tech stack

Netflix DGS · Spring Boot 3.3 · Kotlin · Apollo Router / Federation v2 ·
GraphQL subscriptions (graphql-transport-ws) · resilience4j · React 18 +
TypeScript + Vite · Apollo Client · Anthropic Claude · TMDB · Docker.

---

## Prerequisites

- **Node 18+** (frontend + data pipeline)
- **JDK 17+** and **Docker** (to run the JVM subgraphs / router locally)
- Supergraph composition via `./router/compose.sh` (uses **rover** if installed,
  otherwise local `@apollo/composition` via Node)
- _(optional)_ a free **TMDB API key** for live data + real posters — https://www.themoviedb.org/settings/api
  (without it, a bundled offline dataset of real titles with placeholder art is used)
- _(optional)_ an **Anthropic API key** for LLM search (falls back to a rule-based parser without one)

## Quickstart (local, with Docker)

```bash
# 1. Build the data snapshot (generates the catalog + synthetic profiles/history
#    and syncs the JSON into each subgraph's resources).
#    Keyless: uses the bundled offline curated catalog.
cd tools/data-pipeline && npm run build && cd ../..
#    For LIVE TMDB data + real posters: paste TMDB_API_KEY into requirements.txt
#    (see requirements.example.txt), then re-run the pipeline command above.

# 2. Compose the three subgraph schemas into the supergraph.
./router/compose.sh    # -> router/supergraph.graphql

# 3. Bring up router + 3 subgraphs (+ optional frontend).
#    Subgraphs are JVM — allow ~30–45s before queries succeed.
ANTHROPIC_API_KEY=YOUR_ANTHROPIC_KEY docker compose up --build

# 4. Frontend (dev server with hot reload):
cd frontend && npm install && npm run dev   # http://localhost:5173
```

- **Frontend:** http://localhost:5173
- **Supergraph + Apollo Sandbox:** http://localhost:4000
- **Subgraph GraphiQL:** http://localhost:8081/graphiql (catalog), `:8082`, `:8083`
- **Router metrics:** http://localhost:9090/metrics

## Testing

Automated tests cover the frontend (Vitest), data snapshot invariants, supergraph
composition, and JVM subgraph unit/integration tests (JUnit 5).

```bash
# Node/TS suites (fast — no Docker/JVM required)
npm test

# Include Kotlin subgraph tests (requires JDK 17+ and Gradle on PATH)
npm run test:all
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for per-package commands and PR expectations.
Full guide: [docs/TESTING.md](docs/TESTING.md).
CI runs on every push/PR via [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

### Running without Docker

Each subgraph is a standalone Gradle project:

```bash
cd subgraphs/catalog && ./gradlew bootRun     # repeat for profiles, recommendations
```

(Build images on Render/Fly use a `gradle:8.10.2-jdk17` base, so no local Gradle
wrapper jar is required to deploy.) Then `./router/compose.sh` and run the router
binary (or `docker compose up router`) against the local subgraphs.

---

## Natural-language search

The catalog subgraph's `search(query)` resolver:

1. Sends the query to **Claude** (`claude-haiku-4-5` by default, configurable via
   `ANTHROPIC_MODEL`) using the Messages API with **structured outputs** so the
   model returns a schema-valid filter (genres, moods, decade → year range,
   runtime cap, rating, type, keywords).
2. If no `ANTHROPIC_API_KEY` is set, or the call times out/errors, it transparently
   falls back to a **deterministic rule-based parser** — the UI shows the source
   (`✦ Parsed by Claude` vs `⚙ Rule-based`).
3. The parsed filter runs against the in-memory catalog and ranks results.

Try: `feel-good 90s sci-fi under 2 hours` · `dark gritty crime shows` ·
`highly rated animated family movies`.

## Real-time "Trending now"

A producer in the catalog subgraph ticks every couple of seconds, applies a burst
of simulated view-count events, recomputes the Top-N, and fans it out to every
WebSocket subscriber via a Reactor replay sink. The frontend's live rail shows
rank movement (▲/▼).

> **Tradeoff:** federated subscriptions through the Apollo Router are an
> **Enterprise** feature, so the frontend subscribes **directly to the catalog
> subgraph** over `graphql-transport-ws` (`/subscriptions`), while all queries go
> through the router. Configurable via `VITE_TRENDING_WS_URL`.

## Resilience (demo the circuit breaker)

```bash
# Restart recommendations with fault injection: ~70% of computes are slowed past
# the timeout, tripping the resilience4j breaker. The supergraph keeps serving
# popularity-based fallbacks; watch the ops panel circuit go CLOSED → OPEN.
RECO_FAULT_RATE=0.7 docker compose up -d --build recommendations
```

## Observability

Open the **◈ Ops** panel in the app: it polls `systemHealth` (per-subgraph status
+ latency) and `recommendationHealth` (circuit state, degraded flag, last compute
time) through the supergraph. Raw Prometheus metrics: router `:9090/metrics`,
each subgraph `/actuator/prometheus`.

---

## Deployment

The backend (router + 3 subgraphs) deploys to **Render**; the frontend to **Vercel**.

**Before deploying**, commit the generated artifacts (Render/Vercel build from git):

```bash
# data/*.json is already generated + committed (offline mode). To refresh, or for
# live TMDB data + posters, re-run with a key:
#   cd tools/data-pipeline && TMDB_API_KEY=... npm run build && cd ../..
./router/compose.sh                                                     # router/supergraph.graphql
git add data subgraphs/*/src/main/resources/data router/supergraph.graphql
```

### Backend → Render

1. Push the repo to GitHub.
2. In Render: **New → Blueprint**, point at the repo. It reads [`render.yaml`](render.yaml)
   and creates `catalog`, `profiles`, `recommendations`, and `router`.
3. Set `ANTHROPIC_API_KEY` on the **catalog** service (optional; omit for rule-based search).
4. The router's public URL is your supergraph endpoint; the catalog's public URL
   hosts the trending WebSocket.

> JVM services want memory headroom — `starter` works for this small dataset; bump
> to `standard` if a service OOMs. Fly.io alternative: [deploy/fly.example.toml](deploy/fly.example.toml).

### Frontend → Vercel

1. **New Project** → import the repo → set **Root Directory** to `frontend/`.
2. Environment variables:
   - `VITE_ROUTER_URL` = `https://<your-router>.onrender.com`
   - `VITE_TRENDING_WS_URL` = `wss://<your-catalog>.onrender.com/subscriptions`
3. Deploy. Vercel auto-detects Vite ([`frontend/vercel.json`](frontend/vercel.json)).

Update the CI badge in this README with your GitHub username/repo name.

---

## Attribution

This product uses the **TMDB API** but is **not endorsed or certified by TMDB**.
Movie/show metadata, posters, and ratings are © their respective owners and
sourced via [The Movie Database](https://www.themoviedb.org/). Styling is original
and intentionally distinct from Netflix's branding/assets.

## What was verified vs. builds-on-deploy

- ✅ **CI** — GitHub Actions: frontend Vitest, pipeline invariants, supergraph compose, Gradle tests per subgraph.
- ✅ **Frontend** type-checks (`tsc`), builds (`vite build`), and unit/component tests (`vitest`).
- ✅ **Data pipeline** snapshot invariants (`node --test`) on committed `data/*.json`.
- ✅ **Supergraph** composes without federation errors (`router/test`).
- ✅ **Data pipeline** runs end-to-end — generated 62 titles + 6 profiles + 134
  viewing events (offline mode), synced into all three subgraphs. Committed so the
  app is data-ready on clone; re-run with a TMDB key for live data.
- ⚙️ **JVM subgraphs + router** are built via Docker on deploy (Render/Fly) using a
  `gradle:8.10.2-jdk17` base image; pinned to DGS 10.2.1 / Spring Boot 3.3.5 /
  Apollo Router v1.58.0 / Federation `=2.9.0`.

## License

[MIT](LICENSE) — see [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.

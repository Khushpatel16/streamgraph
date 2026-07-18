# Presenting StreamGraph on your portfolio

StreamGraph is designed to read well on GitHub **and** in interviews. Use this guide when linking it from a resume, LinkedIn, or portfolio site.

## Elevator pitch (30 seconds)

> StreamGraph is a Netflix-*architecture*-inspired streaming catalog backed by a **real federated GraphQL supergraph**: three Kotlin Netflix DGS subgraphs composed behind Apollo Router, with a React UI that demonstrates NL search, live subscriptions, watchlist mutations, and circuit-breaker resilience.

## What to highlight

| Talking point | Where to show it |
|---------------|------------------|
| Federation `@key` on `Title` | Title page → **Federation map**; [docs/architecture.md](architecture.md) |
| One query, three subgraphs | **◈ Ops** panel → copy sample query → Apollo Sandbox |
| Live subscriptions | Home → **Trending now** rail (pulsing live dot) |
| Graceful degradation | README resilience section; ops circuit state |
| Command palette + query log | `⌘K` anywhere; **◈ Ops** → recent client operations |
| Movies vs series browse | `/browse` → Movies / Series tabs |
| Star ratings + episodes | Title page → rate locally; series get episode grid |

## Recommended demo flow (2–3 min)

1. **Profile gate** — six profiles, different taste data (`/profiles`)
2. **Home** — hero, trending subscription, personalized row
3. **Search** — `feel-good 90s sci-fi under 2 hours` (rule-based parser, no API key)
4. **Title detail** — federation map, **federated star rating**, metadata panel, share link
5. **Player** — progress syncs via `recordViewingProgress` mutation → Continue watching row
6. **Search** — click intent chip → `/filter` structured catalog query
7. **Ops panel** — latency, circuit breaker, query activity log, sample query + mutation

## GitHub checklist before sharing

- [ ] Run `npm run setup:github <username>` (or set `VITE_GITHUB_REPO` for frontend builds)
- [ ] Push to `main` — confirm **CI** workflow is green
- [ ] Deploy backend (Render blueprint) + frontend (Vercel) — add live URLs to README
- [ ] Add repo topics: `graphql`, `apollo-federation`, `kotlin`, `react`, `netflix-dgs`, `portfolio`
- [ ] Pin the repo on your GitHub profile
- [ ] Optional: record a 60s screen capture for README (`docs/demo.gif`)

## Resume bullet examples

- Built a federated GraphQL supergraph (Apollo Router + 3 DGS subgraphs) with watchlist mutations, NL search, and WebSocket trending subscriptions.
- Shipped CI with Vitest + JUnit coverage, snapshot invariants, and supergraph composition checks.
- Designed a cinematic React SPA with deep links, simulated player, kids-safe filtering, and in-app observability.

## Interview deep-dives

Be ready to explain:

1. Why trending subscriptions bypass the router (Enterprise feature tradeoff)
2. How `Title` is owned vs extended vs referenced across subgraphs
3. How resilience4j prevents recommendation failures from taking down the supergraph
4. Why data is bundled at build time (keyless deploy) vs fetched at runtime

See also [TESTING.md](TESTING.md) and [CONTRIBUTING.md](../CONTRIBUTING.md).

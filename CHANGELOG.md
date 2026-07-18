# Changelog

All notable changes to StreamGraph are documented here.

## [Unreleased]

### Added
- **Federated viewing mutations** — `recordViewingProgress` + `rateTitle` on profiles subgraph
- **Player → supergraph sync** — progress saved to profiles subgraph (localStorage for resume UX)
- **Star ratings via federation** — replaces local-only storage; uses `ViewingEvent.rating`
- **Filter browse page** (`/filter`) — structured `titles(filter: TitleFilter)` without NL parser
- **Clickable search intent chips** — jump to catalog filter or keyword search
- **Title metadata panel** — vote count, popularity, keywords, TMDB id, copy `@key` id
- **Profile gate stats** — watched / saved counts per profile
- **Dynamic catalog stats** on home strip (live title + genre counts)
- Tests for `filterUrl` and `TitleMetadata`

### Prior iteration
- **Command palette** (`⌘/Ctrl+K`) — jump to routes, genres, or GitHub
- **Query activity log** in Ops panel — client-side Apollo operation timing
- **Network status** indicator in the nav (supergraph health poll)
- **Home stats strip** — titles, genres, subgraph count
- **Star ratings** — local per-profile ratings on title pages
- **Episode picker** — simulated season grid for series (`SHOW` type)
- **Browse tabs** — Genres / Movies / Series via `titles(filter: { type })`
- **Back to top** floating button on long pages
- **Central site config** — `VITE_GITHUB_REPO` for portfolio links
- **`scripts/setup-github.mjs`** — one-shot GitHub username wiring
- **PWA manifest** — installable metadata for portfolio demos
- Tests for `ratings` and `queryLog` modules

### Changed
- Footer and About page use shared `siteConfig` instead of hard-coded URLs

## Prior iterations

- Federated supergraph (catalog, profiles, recommendations)
- Cinematic React UI with routing, player, watchlist mutations
- Profile gate, kids-safe filtering, genre browse, About page
- CI pipeline, JVM + frontend + pipeline tests
- Portfolio docs (`docs/PORTFOLIO.md`), SECURITY.md, Dependabot

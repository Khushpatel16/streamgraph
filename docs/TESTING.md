# StreamGraph — testing guide

## Quick commands

| Suite | Command | Runner |
| --- | --- | --- |
| All Node/TS | `npm test` | Vitest + `node:test` |
| Frontend only | `npm run test:frontend` | Vitest + RTL |
| Data invariants | `npm run test:pipeline` | `node:test` |
| Supergraph compose | `npm run test:router` | `node:test` + `@apollo/composition` |
| JVM subgraphs | `npm run test:subgraphs` | JUnit 5 (Gradle) |
| Everything | `npm run test:all` | Above combined |

## What each suite covers

### Frontend (`frontend/src/**/*.test.ts(x)`)

- **lib/** — localStorage helpers, formatting utilities
- **components/** — TitleCard progress UI, FederationMap, EmptyState

Run with coverage: `cd frontend && npm run test:coverage`

### Data pipeline (`tools/data-pipeline/test/`)

Validates the committed snapshot under `/data`:

- 62 titles with required metadata fields
- 6 profiles with watchlists
- Viewing history references real title ids
- Subgraph resource copies match canonical `/data`

### Router (`router/test/`)

- Composes catalog + profiles + recommendations SDLs
- Asserts watchlist mutations and federated `Title` fields exist
- Verifies committed `supergraph.graphql` is present

### JVM subgraphs (`subgraphs/*/src/test/kotlin/`)

| Subgraph | Tests |
| --- | --- |
| **catalog** | `RuleBasedIntentParser` NL queries; `CatalogRepository` filter/search |
| **profiles** | Watchlist add/remove idempotency; snapshot load |
| **recommendations** | Score bounds; `recommendedForYou`; `becauseYouWatched`; fallback |

## CI

GitHub Actions workflow [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on every push/PR to `main`/`master`:

1. Frontend typecheck + Vitest
2. Data pipeline invariants
3. Router composition + stale supergraph check
4. Gradle `test` matrix (catalog, profiles, recommendations)

## Adding tests

- **New GraphQL field?** Add a repository or `@GraphQlTest` in the owning subgraph + re-run `./router/compose.sh`.
- **New UI component?** Colocate `ComponentName.test.tsx` and mock Apollo with `MockedProvider` when needed.
- **New snapshot shape?** Extend `tools/data-pipeline/test/invariants.test.mjs`.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for PR expectations.

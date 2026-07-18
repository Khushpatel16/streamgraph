# Contributing to StreamGraph

Thanks for your interest in StreamGraph. This repo is structured as a portfolio-grade federated GraphQL demo — PRs that add tests, docs, or focused features are welcome.

## Development setup

1. **Data snapshot** (keyless offline mode):
   ```bash
   cd tools/data-pipeline && npm install && npm run build && cd ../..
   ```
2. **Compose supergraph**:
   ```bash
   ./router/compose.sh
   ```
3. **Backend** (Docker):
   ```bash
   docker compose up --build
   ```
4. **Frontend**:
   ```bash
   cd frontend && npm install && npm run dev
   ```

Optional: paste `TMDB_API_KEY` into `requirements.txt` (see `requirements.example.txt`).

## Running tests

```bash
# All Node/TS tests (frontend + pipeline + router composition)
npm test

# Individual suites
npm run test:frontend
npm run test:pipeline
npm run test:router
npm run test:subgraphs   # requires JDK 17+
```

### Frontend

```bash
cd frontend && npm test          # single run
cd frontend && npm run test:watch
```

Uses **Vitest** + **React Testing Library**.

### Data pipeline

```bash
cd tools/data-pipeline && npm test
```

Uses Node's built-in `node:test` runner — validates committed catalog/profile snapshots.

### Supergraph composition

```bash
cd router && npm test
```

Ensures the three subgraph SDLs compose without federation errors.

### JVM subgraphs

```bash
cd subgraphs/catalog && gradle test
cd subgraphs/profiles && gradle test
cd subgraphs/recommendations && gradle test
```

Uses **JUnit 5** + Spring Boot Test / DGS test utilities.

## Pull request checklist

- [ ] Tests pass locally (`npm test` and subgraph `gradle test` if you touched backend)
- [ ] `./router/compose.sh` succeeds after any GraphQL schema change
- [ ] Re-run `tools/data-pipeline` build if you change snapshot shape
- [ ] No secrets committed (`.env`, `requirements.txt` with keys)
- [ ] README updated if behavior or setup changed

## Code style

- **Kotlin:** match existing DGS/Spring patterns; prefer focused unit tests for parsers and repositories.
- **TypeScript:** strict mode; colocate tests as `*.test.ts(x)` next to source or under `src/test/`.
- **Commits:** imperative subject line, e.g. `Add watchlist mutation tests`.

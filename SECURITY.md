# Security Policy

## Supported versions

StreamGraph is a demonstration/portfolio project. Security fixes are best-effort on the default branch.

## Reporting a vulnerability

If you discover a security issue, please **do not** open a public GitHub issue.

1. Email the maintainer (add your contact in the GitHub repo description), or open a private security advisory on GitHub.
2. Include steps to reproduce, impact, and suggested fix if available.

## Secrets

Never commit:

- `.env` with API keys
- `requirements.txt` with real `TMDB_API_KEY` / `ANTHROPIC_API_KEY`

Use `requirements.example.txt` as the template.

## Scope notes

- This project ships a **bundled offline catalog** — no user PII is collected by the demo UI.
- Local playback progress and recently viewed titles are stored in **browser localStorage** only.
- Subgraphs expose Actuator endpoints intended for local/demo observability — restrict exposure in production.

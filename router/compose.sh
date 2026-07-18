#!/usr/bin/env bash
# Compose the three subgraph schemas into router/supergraph.graphql.
# Tries Apollo rover first; falls back to local @apollo/composition via Node.
set -euo pipefail
cd "$(dirname "$0")"

if command -v rover >/dev/null 2>&1; then
  echo "→ composing supergraph with rover…"
  rover supergraph compose --config ./supergraph-config.yaml --elv2-license accept > supergraph.graphql
  echo "✓ wrote router/supergraph.graphql"
  exit 0
fi

if [[ ! -d node_modules/@apollo/composition ]]; then
  echo "→ rover not found; installing @apollo/composition locally…"
  npm install --no-fund --silent
fi

echo "→ composing supergraph with @apollo/composition…"
node compose.mjs

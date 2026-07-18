// Runs the full data pipeline: build the catalog snapshot -> generate synthetic
// profiles/viewing-history -> sync into subgraph resources.
//
// With a key:    TMDB_API_KEY=xxxx npm run build   (live TMDB fetch)
//                or paste TMDB_API_KEY into ../../requirements.txt
// Without a key:                   npm run build   (bundled offline curated catalog)

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { loadKeys } from "./lib/load-keys.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
loadKeys();

function run(script) {
  console.log(`\n=== ${script} ===`);
  const r = spawnSync(process.execPath, [join(__dirname, script)], {
    stdio: "inherit",
    env: process.env,
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const hasKey = !!process.env.TMDB_API_KEY?.trim();
if (!hasKey) {
  console.log(
    "ℹ No TMDB_API_KEY set — using the bundled offline curated catalog.\n" +
      "  Paste a key into requirements.txt (repo root) or export TMDB_API_KEY\n" +
      "  for live TMDB data + real posters.",
  );
}

run(hasKey ? "fetch-catalog.mjs" : "offline-catalog.mjs");
run("gen-profiles.mjs");
run("sync-to-services.mjs");
console.log("\n✓ data pipeline complete");

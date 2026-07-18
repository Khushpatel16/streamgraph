// Copies the canonical /data snapshot into each subgraph's classpath resources
// so the JSON is bundled into the built jar (works identically under bootRun,
// java -jar, Docker, Render, and Fly — zero runtime config).
//
// /data is the single source of truth; these copies are derived. Re-run after
// any `npm run build`.  Idempotent.

import { mkdir, copyFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..", "..");
const DATA_DIR = join(ROOT, "data");

// Which snapshot files each subgraph needs bundled.
const TARGETS = {
  "subgraphs/catalog": ["catalog.json"],
  "subgraphs/profiles": ["profiles.json", "viewing-history.json"],
  "subgraphs/recommendations": [
    "catalog.json",
    "viewing-history.json",
    "profiles.json",
  ],
};

async function main() {
  const available = existsSync(DATA_DIR) ? await readdir(DATA_DIR) : [];
  if (!available.includes("catalog.json")) {
    throw new Error(
      "data/catalog.json missing — run `npm run fetch:catalog` (with TMDB_API_KEY) first.",
    );
  }

  for (const [svc, files] of Object.entries(TARGETS)) {
    const destDir = join(ROOT, svc, "src", "main", "resources", "data");
    await mkdir(destDir, { recursive: true });
    for (const f of files) {
      await copyFile(join(DATA_DIR, f), join(destDir, f));
    }
    console.log(`  ${svc.padEnd(28)} ← ${files.join(", ")}`);
  }
  console.log("\n✓ synced snapshot into subgraph resources");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

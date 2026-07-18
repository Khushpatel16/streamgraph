// Runs `gradle test` in each Kotlin subgraph. Used by CI and `npm run test:subgraphs`.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SUBGRAPHS = ["catalog", "profiles", "recommendations"];

function runGradle(subgraph) {
  const dir = join(ROOT, "subgraphs", subgraph);
  console.log(`\n=== subgraphs/${subgraph}: gradle test ===`);
  const r = spawnSync("gradle", ["test", "--no-daemon", "-q"], {
    cwd: dir,
    stdio: "inherit",
    env: process.env,
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

for (const s of SUBGRAPHS) runGradle(s);
console.log("\n✓ all subgraph tests passed");

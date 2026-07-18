#!/usr/bin/env node
/**
 * Wire GitHub username/repo into README badge, package.json, and docs.
 * Usage: node scripts/setup-github.mjs khush
 *    or: GITHUB_USER=khush node scripts/setup-github.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const user = process.argv[2] || process.env.GITHUB_USER;
const repoName = process.env.GITHUB_REPO || "streamgraph";

if (!user) {
  console.error("Usage: node scripts/setup-github.mjs <github-username>");
  console.error("   or: GITHUB_USER=you node scripts/setup-github.mjs");
  process.exit(1);
}

const slug = `${user}/${repoName}`;
const replace = (path) => {
  const full = join(root, path);
  const text = readFileSync(full, "utf8");
  const next = text.replaceAll("YOUR_USERNAME/streamgraph", slug);
  if (next !== text) {
    writeFileSync(full, next);
    console.log(`updated ${path}`);
  }
};

replace("README.md");
replace("package.json");
replace("docs/PORTFOLIO.md");

console.log(`\nDone. Set VITE_GITHUB_REPO=${slug} when building the frontend.`);

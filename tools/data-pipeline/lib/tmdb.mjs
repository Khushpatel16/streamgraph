// Minimal TMDB v3 client. Supports either a v3 API key (query param) or a
// v4 read-access token (Bearer header) — auto-detected from the value shape.
// Docs: https://developer.themoviedb.org/reference/intro/getting-started

import { loadKeys } from "./load-keys.mjs";

const BASE = "https://api.themoviedb.org/3";
export const IMG = "https://image.tmdb.org/t/p";

loadKeys();
const KEY = process.env.TMDB_API_KEY?.trim();
if (!KEY) {
  console.error(
    "\n✖ TMDB_API_KEY is not set.\n" +
      "  Get a free key at https://www.themoviedb.org/settings/api, then either:\n" +
      "    • paste it into requirements.txt (repo root), or\n" +
      "    • TMDB_API_KEY=xxxx npm run build\n",
  );
  process.exit(1);
}

// v4 tokens are JWTs (three dot-separated segments). v3 keys are 32-char hex.
const isV4Token = KEY.split(".").length === 3;

const headers = isV4Token
  ? { Authorization: `Bearer ${KEY}`, accept: "application/json" }
  : { accept: "application/json" };

let calls = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function tmdb(path, params = {}, attempt = 0) {
  const url = new URL(BASE + path);
  if (!isV4Token) url.searchParams.set("api_key", KEY);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  }

  calls += 1;
  // Gentle pacing — TMDB allows ~50 req/s but we stay polite.
  if (calls % 40 === 0) await sleep(1000);

  const res = await fetch(url, { headers });
  if (res.status === 429) {
    const retry = Number(res.headers.get("retry-after") || 2);
    console.warn(`  · rate-limited, backing off ${retry}s`);
    await sleep(retry * 1000);
    return tmdb(path, params, attempt);
  }
  if (!res.ok) {
    if (attempt < 3) {
      await sleep(500 * (attempt + 1));
      return tmdb(path, params, attempt + 1);
    }
    throw new Error(`TMDB ${path} -> ${res.status} ${await res.text()}`);
  }
  return res.json();
}

export function posterUrl(path, size = "w500") {
  return path ? `${IMG}/${size}${path}` : null;
}
export function backdropUrl(path, size = "w1280") {
  return path ? `${IMG}/${size}${path}` : null;
}

export function reportCalls() {
  return calls;
}

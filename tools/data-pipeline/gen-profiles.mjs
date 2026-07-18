// Generates synthetic profiles + viewing history that reference REAL title ids
// from data/catalog.json. Each profile has a distinct genre bias (so the
// recommender has signal) with deliberate overlap (so collaborative filtering
// surfaces "others who watched X also watched Y"). Output is deterministic
// (seeded RNG) so the committed snapshot is reproducible.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "..", "data");

// --- deterministic RNG (mulberry32) ----------------------------------------
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20260530);
const rand = () => rng();
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const chance = (p) => rand() < p;

const PROFILES = [
  { id: "profile-1", name: "Alex", avatarColor: "#E50914", isKids: false,
    favoriteGenres: ["Science Fiction", "Action", "Adventure", "Thriller"] },
  { id: "profile-2", name: "Priya", avatarColor: "#1DB954", isKids: false,
    favoriteGenres: ["Romance", "Comedy", "Drama"] },
  { id: "profile-3", name: "Sam", avatarColor: "#9B59B6", isKids: false,
    favoriteGenres: ["Horror", "Thriller", "Mystery"] },
  { id: "profile-4", name: "Maya", avatarColor: "#F39C12", isKids: false,
    favoriteGenres: ["Drama", "Mystery", "Science Fiction"] },
  { id: "profile-5", name: "Diego", avatarColor: "#3498DB", isKids: false,
    favoriteGenres: ["Comedy", "Action", "Adventure"] },
  { id: "profile-kids", name: "Lil' Stream", avatarColor: "#2ECC71", isKids: true,
    favoriteGenres: ["Animation", "Family", "Adventure", "Fantasy"] },
];

function isoDaysAgo(days) {
  const d = new Date(Date.now() - days * 86400_000);
  return d.toISOString();
}

function buildHistoryFor(profile, titles) {
  // Score each title by overlap with the profile's favorite genres.
  const favs = new Set(profile.favoriteGenres);
  const scored = titles.map((t) => {
    const overlap = t.genres.filter((g) => favs.has(g)).length;
    // Kids profile only ever watches family-safe content.
    const allowed = !profile.isKids || ["G", "PG"].includes(t.maturityRating);
    return { t, weight: allowed ? overlap * 3 + (t.popularity > 30 ? 1 : 0) : 0 };
  });

  const pool = scored.filter((s) => s.weight > 0);
  pool.sort((a, b) => b.weight - a.weight);

  // Watch 16–28 titles, biased toward the high-overlap head of the pool.
  const count = 16 + Math.floor(rand() * 12);
  const head = pool.slice(0, Math.min(pool.length, count * 3));
  const chosen = new Map();
  let guard = 0;
  while (chosen.size < Math.min(count, head.length) && guard++ < count * 12) {
    // Triangular-ish bias toward the front of the (genre-sorted) head.
    const idx = Math.floor(Math.pow(rand(), 1.7) * head.length);
    const { t } = head[idx];
    if (!chosen.has(t.id)) chosen.set(t.id, t);
  }

  const events = [];
  for (const t of chosen.values()) {
    const strongMatch = t.genres.some((g) => favs.has(g));
    const completion = strongMatch
      ? Math.min(1, 0.7 + rand() * 0.3)
      : Math.min(1, 0.2 + rand() * 0.6);
    const rated = chance(0.55);
    const rating = rated
      ? strongMatch
        ? 4 + Math.round(rand()) // 4–5
        : 2 + Math.round(rand() * 2) // 2–4
      : null;
    events.push({
      profileId: profile.id,
      titleId: t.id,
      watchedAt: isoDaysAgo(Math.floor(rand() * 120)),
      completion: Math.round(completion * 100) / 100,
      rating,
    });
  }
  // Sort newest-first for nice UI display.
  events.sort((a, b) => (a.watchedAt < b.watchedAt ? 1 : -1));

  // Watchlist: high-overlap titles the profile has NOT watched yet.
  const watchlist = [];
  for (const { t } of head) {
    if (watchlist.length >= 8) break;
    if (!chosen.has(t.id)) watchlist.push(t.id);
  }

  return { events, watchlist };
}

async function main() {
  const raw = JSON.parse(
    await readFile(join(DATA_DIR, "catalog.json"), "utf8"),
  );
  const titles = raw.titles;
  if (!titles?.length) {
    throw new Error("data/catalog.json is empty — run `npm run fetch:catalog` first.");
  }

  const allEvents = [];
  for (const p of PROFILES) {
    const { events, watchlist } = buildHistoryFor(p, titles);
    p.watchlist = watchlist;
    allEvents.push(...events);
    console.log(
      `  ${p.name.padEnd(12)} → ${events.length} viewing events, ${watchlist.length} on watchlist`,
    );
  }

  await writeFile(
    join(DATA_DIR, "profiles.json"),
    JSON.stringify(
      { generatedAt: new Date().toISOString(), profiles: PROFILES },
      null,
      2,
    ),
  );
  await writeFile(
    join(DATA_DIR, "viewing-history.json"),
    JSON.stringify(
      { generatedAt: new Date().toISOString(), count: allEvents.length, events: allEvents },
      null,
      2,
    ),
  );

  console.log(
    `\n✓ wrote ${PROFILES.length} profiles and ${allEvents.length} viewing events`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

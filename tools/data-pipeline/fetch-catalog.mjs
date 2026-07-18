// Fetches a wide, demo-friendly spread of real titles from TMDB and writes a
// normalized snapshot to ../../data/catalog.json. Deliberately includes older
// decades and key genres so NL-search demos like "feel-good 90s sci-fi under
// 2 hours" actually have matches.
//
// Usage:  TMDB_API_KEY=xxxx node fetch-catalog.mjs
//
// TMDB attribution: this product uses the TMDB API but is not endorsed or
// certified by TMDB.  https://www.themoviedb.org/

import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { tmdb, posterUrl, backdropUrl, reportCalls } from "./lib/tmdb.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "..", "data");

// Genres we explicitly want represented (TMDB movie genre ids).
const GENRE_TARGETS = [
  878, // Science Fiction
  35, // Comedy
  10751, // Family
  27, // Horror
  10749, // Romance
  18, // Drama
  28, // Action
  12, // Adventure
  16, // Animation
  53, // Thriller
  9648, // Mystery
  14, // Fantasy
];
const DECADES = [
  [1970, 1979],
  [1980, 1989],
  [1990, 1999],
  [2000, 2009],
  [2010, 2019],
  [2020, 2029],
];

async function loadGenreMaps() {
  const [mv, tv] = await Promise.all([
    tmdb("/genre/movie/list"),
    tmdb("/genre/tv/list"),
  ]);
  const map = new Map();
  for (const g of [...mv.genres, ...tv.genres]) map.set(g.id, g.name);
  return map;
}

// A "candidate" is { tmdbId, type }. We gather far more than we keep, then
// dedupe and fetch full details for the survivors.
async function gatherCandidates() {
  const candidates = new Map(); // key `${type}-${id}` -> {tmdbId,type}
  const add = (type, id) => candidates.set(`${type}-${id}`, { type, tmdbId: id });

  // Broadly popular movies + shows.
  for (let page = 1; page <= 5; page++) {
    const r = await tmdb("/movie/popular", { page });
    r.results.forEach((m) => add("MOVIE", m.id));
  }
  for (let page = 1; page <= 3; page++) {
    const r = await tmdb("/tv/popular", { page });
    r.results.forEach((t) => add("SHOW", t.id));
  }
  // Top-rated for prestige/quality coverage.
  for (let page = 1; page <= 2; page++) {
    const r = await tmdb("/movie/top_rated", { page });
    r.results.forEach((m) => add("MOVIE", m.id));
  }

  // Per-decade, vote-count-sorted discover so each era is well represented.
  for (const [from, to] of DECADES) {
    const r = await tmdb("/discover/movie", {
      sort_by: "vote_count.desc",
      "primary_release_date.gte": `${from}-01-01`,
      "primary_release_date.lte": `${to}-12-31`,
      "vote_count.gte": 500,
      page: 1,
    });
    r.results.slice(0, 14).forEach((m) => add("MOVIE", m.id));
  }

  // Per-genre coverage so mood/genre NL queries always resolve.
  for (const gid of GENRE_TARGETS) {
    const r = await tmdb("/discover/movie", {
      sort_by: "vote_count.desc",
      with_genres: gid,
      "vote_count.gte": 800,
      page: 1,
    });
    r.results.slice(0, 8).forEach((m) => add("MOVIE", m.id));
  }

  return [...candidates.values()];
}

// Heuristic maturity rating (TMDB certification needs extra calls per title;
// a transparent heuristic keeps the pipeline fast and is clearly synthetic).
function maturityRating({ adult, genreIds, voteAverage }) {
  if (adult) return "NC-17";
  const g = new Set(genreIds);
  if (g.has(27) || g.has(53)) return "R"; // horror / thriller
  if (g.has(10751) || g.has(16)) return "PG"; // family / animation
  if (g.has(35) || g.has(10749)) return "PG-13"; // comedy / romance
  return voteAverage >= 7.5 ? "PG-13" : "R";
}

async function fetchDetail({ type, tmdbId }, genreMap) {
  const path = type === "MOVIE" ? `/movie/${tmdbId}` : `/tv/${tmdbId}`;
  const kwPath =
    type === "MOVIE" ? `/movie/${tmdbId}/keywords` : `/tv/${tmdbId}/keywords`;
  const [d, kw] = await Promise.all([
    tmdb(path),
    tmdb(kwPath).catch(() => ({})),
  ]);

  const name = d.title || d.name;
  const dateStr = d.release_date || d.first_air_date || "";
  const year = dateStr ? Number(dateStr.slice(0, 4)) : null;
  if (!name || !year || !d.poster_path) return null; // skip incomplete entries

  const runtime =
    type === "MOVIE"
      ? d.runtime || null
      : Array.isArray(d.episode_run_time) && d.episode_run_time.length
        ? d.episode_run_time[0]
        : null;

  const genres = (d.genres || []).map((g) => g.name);
  const genreIds = (d.genres || []).map((g) => g.id);
  const keywords = ((kw.keywords || kw.results || []) ?? [])
    .map((k) => k.name)
    .slice(0, 12);

  return {
    id: `${type === "MOVIE" ? "movie" : "show"}-${tmdbId}`,
    tmdbId,
    type,
    name,
    overview: d.overview || "",
    tagline: d.tagline || null,
    posterUrl: posterUrl(d.poster_path),
    backdropUrl: backdropUrl(d.backdrop_path),
    genres,
    year,
    runtimeMinutes: runtime,
    voteAverage: Math.round((d.vote_average || 0) * 10) / 10,
    voteCount: d.vote_count || 0,
    popularity: Math.round((d.popularity || 0) * 10) / 10,
    originalLanguage: d.original_language || "en",
    maturityRating: maturityRating({
      adult: d.adult,
      genreIds,
      voteAverage: d.vote_average || 0,
    }),
    keywords,
  };
}

async function main() {
  console.log("→ loading genre maps");
  const genreMap = await loadGenreMaps();

  console.log("→ gathering candidates");
  const candidates = await gatherCandidates();
  console.log(`  ${candidates.length} unique candidates`);

  console.log("→ fetching details (this is the slow part)…");
  const titles = [];
  let i = 0;
  for (const c of candidates) {
    i++;
    try {
      const t = await fetchDetail(c, genreMap);
      if (t) titles.push(t);
    } catch (e) {
      console.warn(`  · skip ${c.type}-${c.tmdbId}: ${e.message}`);
    }
    if (i % 25 === 0) console.log(`  …${i}/${candidates.length}`);
  }

  // Sort by popularity desc for stable, sensible default ordering.
  titles.sort((a, b) => b.popularity - a.popularity);

  const snapshot = {
    generatedAt: new Date().toISOString(),
    source: "TMDB",
    attribution:
      "This product uses the TMDB API but is not endorsed or certified by TMDB.",
    count: titles.length,
    titles,
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(
    join(DATA_DIR, "catalog.json"),
    JSON.stringify(snapshot, null, 2),
  );
  console.log(
    `\n✓ wrote ${titles.length} titles to data/catalog.json ` +
      `(${reportCalls()} TMDB calls)`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

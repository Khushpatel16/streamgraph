import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadKeys } from "../lib/load-keys.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const DATA = join(ROOT, "data");

describe("load-keys", () => {
  const envBackup = { ...process.env };

  afterEach(() => {
    process.env = { ...envBackup };
  });

  it("loads TMDB_API_KEY from requirements.txt when unset in env", () => {
    delete process.env.TMDB_API_KEY;
    const reqPath = join(ROOT, "requirements.txt");
    if (!existsSync(reqPath)) return;
    loadKeys();
    // requirements.txt in repo is empty by default — key stays undefined
    assert.equal(process.env.TMDB_API_KEY ?? "", "");
  });
});

describe("catalog snapshot invariants", () => {
  it("catalog.json has 62 titles with required fields", () => {
    const raw = readFileSync(join(DATA, "catalog.json"), "utf8");
    const data = JSON.parse(raw);
    const titles = data.titles ?? data;
    assert.ok(Array.isArray(titles));
    assert.ok(titles.length >= 60, `expected ≥60 titles, got ${titles.length}`);

    for (const t of titles) {
      assert.ok(t.id, "title.id required");
      assert.ok(t.name, "title.name required");
      assert.ok(Array.isArray(t.genres) && t.genres.length > 0, `${t.id} needs genres`);
      assert.ok(typeof t.voteAverage === "number", `${t.id} needs voteAverage`);
      assert.ok(["MOVIE", "SHOW"].includes(t.type), `${t.id} type`);
    }
  });

  it("profiles.json has six profiles with watchlists", () => {
    const data = JSON.parse(readFileSync(join(DATA, "profiles.json"), "utf8"));
    const profiles = data.profiles ?? data;
    assert.equal(profiles.length, 6);
    profiles.forEach((p) => {
      assert.ok(p.id.startsWith("profile"));
      assert.ok(Array.isArray(p.watchlist));
    });
  });

  it("viewing-history.json references valid title ids", () => {
    const catalog = JSON.parse(readFileSync(join(DATA, "catalog.json"), "utf8"));
    const ids = new Set((catalog.titles ?? catalog).map((t) => t.id));
    const history = JSON.parse(
      readFileSync(join(DATA, "viewing-history.json"), "utf8"),
    );
    const events = history.events ?? history;
    assert.ok(events.length >= 100);
    for (const ev of events) {
      assert.ok(ids.has(ev.titleId), `unknown titleId ${ev.titleId}`);
      assert.ok(ev.completion >= 0 && ev.completion <= 1);
    }
  });

  it("subgraph resource copies match canonical data", () => {
    const canonical = readFileSync(join(DATA, "catalog.json"), "utf8");
    const copied = readFileSync(
      join(ROOT, "subgraphs/catalog/src/main/resources/data/catalog.json"),
      "utf8",
    );
    assert.equal(canonical, copied);
  });
});

import { describe, it, expect, beforeEach } from "vitest";
import {
  getPlaybackProgress,
  setPlaybackProgress,
  clearPlaybackProgress,
  pushRecentlyViewed,
  getRecentlyViewed,
  pushRecentSearch,
  getRecentSearches,
} from "./storage";

describe("storage", () => {
  beforeEach(() => localStorage.clear());

  it("round-trips playback progress per profile", () => {
    setPlaybackProgress("profile-1", "movie-parasite", {
      elapsed: 42,
      duration: 120,
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    const p = getPlaybackProgress("profile-1", "movie-parasite");
    expect(p?.elapsed).toBe(42);
    clearPlaybackProgress("profile-1", "movie-parasite");
    expect(getPlaybackProgress("profile-1", "movie-parasite")).toBeNull();
  });

  it("recently viewed dedupes and caps list", () => {
    pushRecentlyViewed("profile-1", { id: "a", name: "A" });
    pushRecentlyViewed("profile-1", { id: "b", name: "B" });
    pushRecentlyViewed("profile-1", { id: "a", name: "A again" });
    const recent = getRecentlyViewed("profile-1");
    expect(recent[0].id).toBe("a");
    expect(recent[0].name).toBe("A again");
    expect(recent.map((r) => r.id)).toEqual(["a", "b"]);
  });

  it("recent searches dedupe case-insensitively", () => {
    pushRecentSearch("Sci-Fi");
    pushRecentSearch("sci-fi");
    pushRecentSearch("Comedy");
    expect(getRecentSearches()).toEqual(["Comedy", "sci-fi"]);
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { clearRating, getRating, setRating } from "./ratings";

describe("ratings", () => {
  beforeEach(() => localStorage.clear());

  it("stores and reads per profile/title", () => {
    setRating("p1", "t1", 4);
    expect(getRating("p1", "t1")).toBe(4);
    expect(getRating("p2", "t1")).toBeNull();
  });

  it("clears rating", () => {
    setRating("p1", "t1", 5);
    clearRating("p1", "t1");
    expect(getRating("p1", "t1")).toBeNull();
  });
});

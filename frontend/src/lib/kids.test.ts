import { describe, it, expect } from "vitest";
import { isKidsSafe, filterKidsSafe } from "./kids";

describe("kids", () => {
  it("allows G and PG ratings", () => {
    expect(isKidsSafe({ maturityRating: "G" })).toBe(true);
    expect(isKidsSafe({ maturityRating: "PG" })).toBe(true);
  });

  it("blocks mature ratings", () => {
    expect(isKidsSafe({ maturityRating: "PG-13" })).toBe(false);
    expect(isKidsSafe({ maturityRating: "R" })).toBe(false);
  });

  it("filterKidsSafe removes non-kids titles", () => {
    const titles = [
      { id: "1", maturityRating: "G" },
      { id: "2", maturityRating: "R" },
      { id: "3", maturityRating: "PG" },
    ];
    expect(filterKidsSafe(titles).map((t) => t.id)).toEqual(["1", "3"]);
  });
});

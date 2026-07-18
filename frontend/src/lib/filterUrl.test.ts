import { describe, expect, it } from "vitest";
import {
  filterLabel,
  filterToSearchParams,
  parseFilterSearchParams,
} from "./filterUrl";

describe("filterUrl", () => {
  it("round-trips type and genre params", () => {
    const qs = filterToSearchParams({ type: "MOVIE", genres: ["Sci-Fi"] });
    const parsed = parseFilterSearchParams(new URLSearchParams(qs));
    expect(parsed.type).toBe("MOVIE");
    expect(parsed.genres).toEqual(["Sci-Fi"]);
  });

  it("builds human label", () => {
    const label = filterLabel({
      type: "SHOW",
      genres: ["Drama"],
      keywords: [],
      yearMin: 1990,
      yearMax: 1999,
    });
    expect(label).toContain("Series");
    expect(label).toContain("Drama");
    expect(label).toContain("1990");
  });
});

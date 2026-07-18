import { describe, it, expect } from "vitest";
import { runtime, scorePct, fmtViews, initials } from "./format";

describe("format", () => {
  it("runtime formats hours and minutes", () => {
    expect(runtime(132)).toBe("2h 12m");
    expect(runtime(45)).toBe("45m");
    expect(runtime(null)).toBe("");
  });

  it("scorePct rounds to percent match", () => {
    expect(scorePct(0.876)).toBe("88% match");
    expect(scorePct(undefined)).toBe("");
  });

  it("fmtViews abbreviates thousands", () => {
    expect(fmtViews(1500)).toBe("1.5k");
    expect(fmtViews(800)).toBe("800");
  });

  it("initials takes up to two words", () => {
    expect(initials("Alex Johnson")).toBe("AJ");
    expect(initials("Madonna")).toBe("M");
  });
});

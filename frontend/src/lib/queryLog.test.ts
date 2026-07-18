import { describe, expect, it } from "vitest";
import { getQueryLog, pushQueryLog, subscribeQueryLog } from "./queryLog";

describe("queryLog", () => {
  it("keeps newest entries first and caps length", () => {
    for (let i = 0; i < 20; i++) {
      pushQueryLog({
        name: `Q${i}`,
        ms: i,
        at: new Date().toISOString(),
        ok: true,
      });
    }
    const log = getQueryLog();
    expect(log.length).toBeLessThanOrEqual(12);
    expect(log[0]?.name).toBe("Q19");
  });

  it("notifies subscribers", () => {
    let seen = 0;
    const unsub = subscribeQueryLog(() => {
      seen += 1;
    });
    pushQueryLog({ name: "Home", ms: 12, at: "", ok: true });
    unsub();
    expect(seen).toBeGreaterThan(0);
  });
});

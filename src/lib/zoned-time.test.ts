import { describe, expect, it } from "vitest";

import { fromSlot, suggestInstant, toSlot } from "@/lib/zoned-time";

const zone = "Asia/Kolkata";

describe("slots", () => {
  it("converts both ways, across midnight in UTC", () => {
    const slot = { date: "2026-12-17", time: "02:15" };
    const instant = fromSlot(slot, zone);
    expect(instant).toBe("2026-12-16T20:45:00.000Z");
    expect(toSlot(instant ?? "", zone)).toEqual(slot);
  });

  it("is null while incomplete", () => {
    expect(fromSlot({ date: "", time: "10:00" }, zone)).toBeNull();
  });
});

describe("suggestInstant", () => {
  // 14:20 in Kolkata.
  const now = Date.parse("2026-12-16T08:50:00Z");

  it("picks the morning, the next hour today, or nothing", () => {
    expect(suggestInstant("2026-12-18", zone, now)).toBe(
      "2026-12-18T04:30:00.000Z",
    );
    const today = suggestInstant("2026-12-16", zone, now);
    expect(Date.parse(today ?? "")).toBeGreaterThan(now);
    expect(suggestInstant("2026-12-15", zone, now)).toBeNull();
  });
});

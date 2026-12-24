import { describe, it, expect } from "vitest";
import { isOrderingPaused, isClosureNoticeActive } from "@/lib/closures";
import {
  canAcceptOrders,
  generateCateringTimeSlots,
  generatePickupSlotsForDate,
  getNextOpeningTime,
} from "@/lib/restaurant-hours";

describe("holiday closures", () => {
  it("pauses ordering on Pacific calendar days, not UTC ones", () => {
    expect(isOrderingPaused(new Date("2026-12-24T07:59:00Z"))).toBe(false); // 12/23 11:59 PM PT
    expect(isOrderingPaused(new Date("2026-12-24T08:00:00Z"))).toBe(true);
    expect(isOrderingPaused(new Date("2026-12-28T07:59:00Z"))).toBe(true); // 12/27 11:59 PM PT
    expect(isOrderingPaused(new Date("2026-12-28T08:00:00Z"))).toBe(false);
    expect(isOrderingPaused(new Date("2026-12-30T20:00:00Z"))).toBe(false);
    expect(isOrderingPaused(new Date("2026-12-31T20:00:00Z"))).toBe(true);
    expect(isOrderingPaused(new Date("2027-01-02T07:59:00Z"))).toBe(true); // 1/1 11:59 PM PT
    expect(isOrderingPaused(new Date("2027-01-02T08:00:00Z"))).toBe(false);
  });

  it("offers no pickup or catering slots on closed days", () => {
    for (const [y, m, d] of [[2026, 12, 24], [2026, 12, 27], [2026, 12, 31], [2027, 1, 1]]) {
      expect(generatePickupSlotsForDate(new Date(y, m - 1, d))).toEqual([]);
      expect(generateCateringTimeSlots(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`)).toEqual([]);
    }
    expect(generateCateringTimeSlots("2026-12-28").length).toBeGreaterThan(0);
    expect(canAcceptOrders(new Date(2026, 11, 25, 13))).toBe(false);
    expect(canAcceptOrders(new Date(2026, 11, 28, 13))).toBe(true);
  });

  it("skips closed days when finding the next opening", () => {
    expect(getNextOpeningTime(new Date(2026, 11, 24, 9))).toEqual(new Date(2026, 11, 28, 11, 30));
    expect(getNextOpeningTime(new Date(2026, 11, 30, 21))).toEqual(new Date(2027, 0, 2, 11, 30));
  });

  it("drops the notice after January 1", () => {
    expect(isClosureNoticeActive(new Date("2027-01-02T07:59:00Z"))).toBe(true);
    expect(isClosureNoticeActive(new Date("2027-01-02T08:00:00Z"))).toBe(false);
  });
});

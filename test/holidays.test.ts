import { describe, expect, it } from "vitest";
import { GAZETTED_HOLIDAYS, holidayOn, nextHolidays } from "../src/data/holidays.js";

describe("holidays", () => {
  it("has 17 gazetted holidays per year, sorted, in the right year", () => {
    for (const [year, list] of Object.entries(GAZETTED_HOLIDAYS)) {
      expect(list).toHaveLength(17);
      const dates = list.map((h) => h.date);
      expect([...dates].sort()).toEqual(dates);
      for (const d of dates) {
        expect(d.startsWith(year)).toBe(true);
        expect(Number.isNaN(Date.parse(d))).toBe(false);
      }
    }
  });
  it("finds a holiday by date", () => {
    expect(holidayOn("2026-11-08")[0].name).toMatch(/Diwali/);
    expect(holidayOn("2026-11-09")).toEqual([]);
  });
  it("returns both holidays when two fall on one day", () => {
    expect(holidayOn("2027-08-15")).toHaveLength(2);
  });
  it("returns upcoming holidays across a year boundary", () => {
    const next = nextHolidays("2026-12-20", 2);
    expect(next.map((h) => h.date)).toEqual(["2026-12-25", "2027-01-26"]);
  });
});

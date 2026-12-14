import { describe, expect, it } from "vitest";
import { addDays, addMonths, diffDays, isDate, monthKey } from "@/lib/dates";

describe("dates", () => {
  it("validates YYYY-MM-DD", () => {
    expect(isDate("2027-02-01")).toBe(true);
    expect(isDate("2027-02-30")).toBe(false);
    expect(isDate("2027-2-1")).toBe(false);
    expect(isDate("")).toBe(false);
  });
  it("adds and diffs days across months and leap years", () => {
    expect(addDays("2027-02-01", -30)).toBe("2027-01-02");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(diffDays("2027-03-15", "2027-03-01")).toBe(14);
  });
  it("adds months clamping to month end", () => {
    expect(addMonths("2026-12-14", 24)).toBe("2028-12-14");
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
  });
  it("month key", () => expect(monthKey("2027-07-21")).toBe("2027-07"));
});

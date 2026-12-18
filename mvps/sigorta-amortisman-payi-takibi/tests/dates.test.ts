import { describe, expect, it } from "vitest";
import { addDays, addYears, diffDays, fmtDate, isISODate, localToday } from "../lib/dates";
describe("dates", () => {
  it("validates ISO dates", () => {
    expect(isISODate("2026-02-28")).toBe(true);
    expect(isISODate("2026-02-30")).toBe(false);
    expect(isISODate("2026-2-3")).toBe(false);
    expect(isISODate(5)).toBe(false);
  });
  it("adds days across year end", () => expect(addDays("2026-08-15", 180)).toBe("2027-02-11"));
  it("adds a year, leap day rolls back", () => {
    expect(addYears("2026-07-01", 1)).toBe("2027-07-01");
    expect(addYears("2028-02-29", 1)).toBe("2029-02-28");
  });
  it("diffs", () => expect(diffDays("2026-12-18", "2027-01-07")).toBe(20));
  it("formats", () => {
    expect(fmtDate("2027-02-11")).toBe("Feb 11, 2027");
    expect(localToday(new Date(2026, 11, 5, 23, 30))).toBe("2026-12-05");
  });
});

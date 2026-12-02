import { describe, expect, it } from "vitest";
import { addDays, daysBetween, formatDate, formatDays, isIsoDate, localToday, parseBankDate } from "@/lib/dates";

describe("dates", () => {
  it("formats day counts with the right plural", () => {
    expect(formatDays(1)).toBe("1 day");
    expect(formatDays(0)).toBe("0 days");
    expect(formatDays(20)).toBe("20 days");
  });
  it("validates ISO dates", () => {
    expect(isIsoDate("2026-02-28")).toBe(true);
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("2026-2-3")).toBe(false);
    expect(isIsoDate(5)).toBe(false);
  });
  it("counts days across DST and months", () => {
    expect(daysBetween("2026-03-01", "2026-03-31")).toBe(30);
    expect(daysBetween("2026-11-30", "2026-11-01")).toBe(-29);
    expect(addDays("2026-11-30", -45)).toBe("2026-10-16");
  });
  it("formats without TZ shift and computes local today", () => {
    expect(formatDate("2026-12-01")).toBe("Dec 1, 2026");
    expect(localToday(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
  it("parses common bank date formats", () => {
    expect(parseBankDate("2026-11-03")).toBe("2026-11-03");
    expect(parseBankDate("11/03/2026")).toBe("2026-11-03");
    expect(parseBankDate("1/3/2026")).toBe("2026-01-03");
    expect(parseBankDate("11/03/26")).toBe("2026-11-03");
    expect(parseBankDate("2026/11/03")).toBe("2026-11-03");
    expect(parseBankDate(" 11-03-2026 ")).toBe("2026-11-03");
    expect(parseBankDate("13/01/2026")).toBeNull();
    expect(parseBankDate("yesterday")).toBeNull();
  });
});

import { describe, it, expect } from "vitest";
import { parseYear, currentYear, todayIso } from "@/lib/date";
import { isChecklistKey } from "@/lib/checklist";

describe("date helpers", () => {
  it("parseYear accepts sane years, falls back to current", () => {
    expect(parseYear("2025")).toBe(2025);
    expect(parseYear(["2027"])).toBe(2027);
    expect(parseYear("abc")).toBe(currentYear());
    expect(parseYear("1999")).toBe(currentYear());
    expect(parseYear(undefined)).toBe(currentYear());
  });
  it("todayIso is YYYY-MM-DD", () => {
    expect(todayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("checklist keys are validated", () => {
    expect(isChecklistKey("apply")).toBe(true);
    expect(isChecklistKey("x")).toBe(false);
  });
});

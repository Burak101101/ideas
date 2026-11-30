import { describe, expect, it } from "vitest";
import { formatDate, relativeDays } from "../lib/format";

describe("format", () => {
  it("formats ISO dates without time-zone shift", () => {
    expect(formatDate("2026-12-07")).toBe("Dec 7, 2026");
    expect(formatDate("2026-01-01")).toBe("Jan 1, 2026");
  });
  it("describes relative days", () => {
    expect(relativeDays(0)).toBe("today");
    expect(relativeDays(1)).toBe("tomorrow");
    expect(relativeDays(7)).toBe("in 7 days");
    expect(relativeDays(-1)).toBe("1 day late");
    expect(relativeDays(-10)).toBe("10 days late");
  });
});

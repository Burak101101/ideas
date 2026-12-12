import { describe, expect, it } from "vitest";
import { totalsByState, verdict, windowStart } from "@/lib/aggregate";
import { ruleCT, ruleExemptYearly, ruleFye, ruleOver } from "./fixtures";

describe("totalsByState", () => {
  const today = "2026-12-11";
  it("sums the last 12 months per state, sorted by amount", () => {
    const r = totalsByState(
      [
        { date: "2026-12-11", cents: 100, state: "CT" },
        { date: "2025-12-12", cents: 200, state: "CT" },
        { date: "2025-12-11", cents: 999, state: "CT" }, // exactly 12 months ago: outside
        { date: "2026-12-12", cents: 999, state: "NY" }, // future: outside
        { date: "2026-06-01", cents: 5000, state: "NY" },
      ],
      today,
    );
    expect(r.start).toBe("2025-12-11");
    expect(r.totals).toEqual([
      { state: "NY", cents: 5000, count: 1 },
      { state: "CT", cents: 300, count: 2 },
    ]);
    expect(r.outside).toBe(2);
  });
  it("window start handles leap days", () => expect(windowStart("2028-02-29")).toBe("2027-02-28"));
});

describe("verdict", () => {
  it("labels by threshold", () => {
    expect(verdict(49_999_99, ruleCT)).toBe("below");
    expect(verdict(50_000_00, ruleCT)).toBe("register"); // "less than $50,000" is exempt
    expect(verdict(25_000_00, ruleOver)).toBe("below"); // "$25,000 or less" is exempt
    expect(verdict(25_000_01, ruleOver)).toBe("register");
    expect(verdict(1, ruleFye)).toBe("register"); // no size exemption
    expect(verdict(1, undefined)).toBe("no-rule");
    expect(verdict(0, ruleCT, 0)).toBe("none");
  });
  it("Ö2: below the limit but an exemption filing is required", () => {
    expect(verdict(100, ruleExemptYearly)).toBe("below-filing");
    expect(verdict(25_000_00, ruleExemptYearly)).toBe("register");
  });
});

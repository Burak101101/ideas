import { describe, it, expect } from "vitest";
import { money, pct, hours } from "@/lib/format";

describe("format", () => {
  it("formats cents as money with sign", () => {
    expect(money(195000)).toBe("$1,950.00");
    expect(money(-7000, "€")).toBe("−€70.00");
  });
  it("formats signed percentages", () => {
    expect(pct(23.0769)).toBe("+23.1%");
    expect(pct(-5)).toBe("−5%");
    expect(pct(0)).toBe("0%");
    expect(pct(null)).toBe("—");
    expect(pct(50, false)).toBe("50%");
  });
  it("formats hours", () => {
    expect(hours(26)).toBe("26 h");
    expect(hours(0.255)).toBe("0.26 h");
  });
});

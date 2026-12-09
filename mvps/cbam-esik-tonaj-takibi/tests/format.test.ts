import { describe, it, expect } from "vitest";
import { tonnes, kg, longDate } from "@/lib/format";

describe("format", () => {
  it("tonnes trims trailing zeros", () => {
    expect(tonnes(8_000_000)).toBe("8 t");
    expect(tonnes(7_250_000)).toBe("7.25 t");
    expect(tonnes(1_234)).toBe("0.001 t");
  });
  it("kg with thousands separator", () => {
    expect(kg(1_200_000)).toBe("1,200 kg");
    expect(kg(1_500_250)).toBe("1,500.25 kg");
  });
  it("long date", () => {
    expect(longDate("2026-06-29")).toBe("29 Jun 2026");
  });
});

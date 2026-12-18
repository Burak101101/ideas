import { describe, expect, it } from "vitest";
import { fmtMoney, parseMoney, plainMoney, splitProportional } from "../lib/money";
describe("money", () => {
  it("parses", () => {
    expect(parseMoney("20000")).toBe(2_000_000);
    expect(parseMoney("$20,000.5")).toBe(2_000_050);
    expect(parseMoney(" 1,234.56 ")).toBe(123_456);
    for (const bad of ["", "abc", "1,23", "-5", "1.234", "12,34,567"]) expect(parseMoney(bad)).toBeNull();
  });
  it("formats", () => {
    expect(fmtMoney(1_500_000)).toBe("$15,000.00");
    expect(fmtMoney(5)).toBe("$0.05");
    expect(plainMoney(300_000)).toBe("3000.00");
  });
  it("splits proportionally without losing cents", () => {
    expect(splitProportional(100, [1, 1, 1])).toEqual([34, 33, 33]);
    expect(splitProportional(1000, [3, 1])).toEqual([750, 250]);
    expect(splitProportional(10, [0, 0])).toEqual([5, 5]);
    expect(splitProportional(10, [])).toEqual([]);
  });
});

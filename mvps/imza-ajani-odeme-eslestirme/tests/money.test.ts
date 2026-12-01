import { describe, expect, it } from "vitest";
import { centsToInput, formatMoney, parseAmount, parseBankAmount } from "@/lib/money";

describe("parseAmount (user-typed fee)", () => {
  it("accepts plain, $ and comma forms", () => {
    expect(parseAmount("150").cents).toBe(15000);
    expect(parseAmount("$1,250.5").cents).toBe(125050);
    expect(parseAmount(" 99.99 ").cents).toBe(9999);
  });
  it("flags empty, text, negative and >2 decimals without rounding", () => {
    expect(parseAmount("").empty).toBe(true);
    expect(parseAmount("abc").error).toMatch(/number/);
    expect(parseAmount("-5").error).toMatch(/negative/);
    expect(parseAmount("1.005").error).toMatch(/2 decimal/);
    expect(parseAmount("1e12").error).toMatch(/too large/);
  });
});

describe("parseBankAmount (CSV cell, signed)", () => {
  it("parses signs, parentheses, currency and thousands", () => {
    expect(parseBankAmount("150.00")).toBe(15000);
    expect(parseBankAmount("-75.25")).toBe(-7525);
    expect(parseBankAmount("(1,200.00)")).toBe(-120000);
    expect(parseBankAmount("$2,500")).toBe(250000);
    expect(parseBankAmount("+40")).toBe(4000);
    expect(parseBankAmount("USD 40.10")).toBe(4010);
    expect(parseBankAmount("$-12.00")).toBe(-1200);
  });
  it("returns null for empty or garbage", () => {
    expect(parseBankAmount("")).toBeNull();
    expect(parseBankAmount("n/a")).toBeNull();
    expect(parseBankAmount("1.2.3")).toBeNull();
  });
});

describe("format", () => {
  it("formats and round-trips", () => {
    expect(formatMoney(15000)).toBe("$150.00");
    expect(formatMoney(123456)).toBe("$1,234.56");
    expect(centsToInput(15050)).toBe("150.50");
  });
});

import { describe, expect, it } from "vitest";
import { normalizeState, stateName } from "@/lib/states";
import { formatUsd, parseAmount } from "@/lib/money";

describe("normalizeState", () => {
  it("accepts codes and names in any case", () => {
    expect(normalizeState("CT")).toBe("CT");
    expect(normalizeState(" ny ")).toBe("NY");
    expect(normalizeState("New  Jersey")).toBe("NJ");
    expect(normalizeState("district of columbia")).toBe("DC");
  });
  it("rejects unknown values", () => {
    expect(normalizeState("XX")).toBeNull();
    expect(normalizeState("Ontario")).toBeNull();
    expect(normalizeState("")).toBeNull();
  });
  it("names states", () => expect(stateName("PA")).toBe("Pennsylvania"));
});

describe("parseAmount", () => {
  it("parses US money formats to cents", () => {
    expect(parseAmount("$1,234.56")).toBe(123456);
    expect(parseAmount("25")).toBe(2500);
    expect(parseAmount("10.5")).toBe(1050);
    expect(parseAmount("USD 20.00")).toBe(2000);
    expect(parseAmount("-15.00")).toBe(-1500);
  });
  it("rejects garbage and European formats", () => {
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("1.234,56")).toBeNull();
    expect(parseAmount("12,34")).toBeNull();
    expect(parseAmount("")).toBeNull();
  });
  it("formats", () => {
    expect(formatUsd(123456)).toBe("$1,234.56");
    expect(formatUsd(2500000, { whole: true })).toBe("$25,000");
  });
});

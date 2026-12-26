import { describe, expect, it } from "vitest";
import { formatPercent, guessControllable, matchExclusion, parseMoney, parsePastedLines, parsePercent, similarExclusion, splitExclusions } from "@/lib/parse";

describe("parseMoney", () => {
  it.each([
    ["100000", 10_000_000], ["$12,345.67", 1_234_567], ["(500)", -50_000], ["-$500", -50_000], ["$-5", -500], [".5", 50], ["0", 0], ["1,234,567", 123_456_700], ["1.005", 101],
  ])("%s", (raw, cents) => expect(parseMoney(raw)).toBe(cents));
  it.each(["", "abc", "12.345,67", "1,23", "1.2.3", "$", ".", "(-5)", "1e5", "999999999999999"])("rejects %s", (raw) => expect(parseMoney(raw)).toBeNull());
});

it("parsePercent accepts 0 and a % sign, rejects above 100", () => {
  expect(parsePercent("5 %")).toBe(5);
  expect(parsePercent("0")).toBe(0);
  expect(parsePercent("101")).toBeNull();
  expect(parsePercent("-5")).toBeNull();
  expect(formatPercent(25 / 3)).toBe("8.3333%");
});

describe("exclusions", () => {
  const list = splitExclusions("Roof replacement\n- leasing commissions, legal fees;roof replacements\n\n");
  it("splits on lines, commas and semicolons without repeats", () => expect(list).toEqual(["Roof replacement", "leasing commissions", "legal fees"]));
  it.each(["ROOF REPLACEMENT", "Replacement of the roof - Bldg A", "roof replacements"])("matches %s", (n) => expect(matchExclusion(n, list)).toBe("Roof replacement"));
  it("does not match on one word but reports it as similar", () => {
    expect(matchExclusion("Roof repair", list)).toBeNull();
    expect(similarExclusion("Roof repair", list)).toBe("Roof replacement");
    expect(similarExclusion("HVAC replacement", list)).toBeNull();
  });
  it("treats -ies and -xes plurals as the same word", () => {
    expect(matchExclusion("Utilities", ["utility"])).toBe("utility");
    expect(matchExclusion("Income taxes", ["income tax"])).toBe("income tax");
  });
});

it("guesses taxes, insurance and utilities as not controllable", () => {
  for (const n of ["Property taxes", "Insurance", "Utilities", "Snow removal"]) expect(guessControllable(n)).toBe(false);
  for (const n of ["Landscaping", "Security", ""]) expect(guessControllable(n)).toBe(true);
});

it("reads pasted rows and reports what it skipped", () => {
  const r = parsePastedLines("Item\tBuilding cost\tYour share\nLandscaping\t$18,000.00\t1,800\nParking lot 2: 14,000\nRefund (500.00)\nTotal\t32,000\nnotes only\n");
  expect(r.lines).toEqual([{ name: "Landscaping", amount: "$18,000.00" }, { name: "Parking lot 2", amount: "14,000" }, { name: "Refund", amount: "(500.00)" }]);
  expect(r.skipped).toEqual(["Item Building cost Your share", "Total 32,000", "notes only"]);
});

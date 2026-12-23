import { describe, expect, it } from "vitest";
import { decimalMark, isTotalLabel, nightsBetween, normalizeStatus, parseAmount, parseDate, distinctStatuses } from "@/lib/parse";

describe("parseAmount", () => {
  it.each([
    ["1,234.50", 1234.5], ["1.234,50", 1234.5], ["€ 120", 120], ["12,5", 12.5], ["1,234", 1234],
    ["(15.00)", -15], ["-3.2", -3.2], ["1.234.567", 1234567], ["", null], ["n/a", null],
  ])("%s -> %s", (s, n) => expect(parseAmount(s)).toBe(n));
});

describe("parseDate / nightsBetween", () => {
  it("reads ISO, dotted and slashed dates", () => {
    expect(nightsBetween("2026-11-02", "2026-11-05")).toBe(3);
    expect(nightsBetween("02.11.2026", "04.11.2026")).toBe(2);
    expect(nightsBetween("30/11/2026", "02/12/2026")).toBe(2);
    expect(nightsBetween("11/28/2026", "11/30/2026")).toBe(2);
  });
  it("rejects impossible dates and reversed ranges", () => {
    expect(parseDate("2026-02-30")).toBeNull();
    expect(nightsBetween("2026-11-05", "2026-11-02")).toBeNull();
    expect(nightsBetween("", "2026-11-02")).toBeNull();
  });
});

describe("normalizeStatus", () => {
  it.each([
    ["Cancelled", "cancelled"], ["canceled", "cancelled"], ["CANCELLATION", "cancelled"], ["İptal", "cancelled"],
    ["no-show", "noshow"], ["No Show", "noshow"], ["NOSHOW", "noshow"], ["Checked out", "active"], ["", "active"],
    ["Gelmedi", "noshow"], ["Gelmeyen", "noshow"], ["Giriş yapmadı", "noshow"], ["İptal edildi", "cancelled"], ["Konaklama tamamlandı", "active"],
  ])("%s -> %s", (s, v) => expect(normalizeStatus(s)).toBe(v));
});

describe("status overrides", () => {
  it("uses a user override before the built-in rules", () => {
    expect(normalizeStatus("Gelmedi", { gelmedi: "active" })).toBe("active");
    expect(normalizeStatus(" Walk away ", { "walk away": "noshow" })).toBe("noshow");
    expect(normalizeStatus("Cancelled", { other: "active" })).toBe("cancelled");
  });
  it("lists distinct status values with counts and the detected meaning", () => {
    expect(distinctStatuses(["Checked out", "checked out", "Gelmedi", "", "İptal"], {})).toEqual([
      { key: "checked out", value: "Checked out", count: 2, status: "active", overridden: false },
      { key: "gelmedi", value: "Gelmedi", count: 1, status: "noshow", overridden: false },
      { key: "", value: "", count: 1, status: "active", overridden: false },
      { key: "iptal", value: "İptal", count: 1, status: "cancelled", overridden: false },
    ]);
    expect(distinctStatuses(["Walk away"], { "walk away": "noshow" })[0]).toMatchObject({ status: "noshow", overridden: true });
  });
});

describe("thousands and decimals (Ö3)", () => {
  it.each([
    ["1.500", null, 1500], ["12.500", null, 12500], ["1,500", null, 1500], ["1.500", ".", 1.5], ["1.500", ",", 1500],
    ["1,500", ".", 1500], ["1,500", ",", 1.5], ["0.125", null, 0.125], ["1500.125", null, 1500.125], ["12.125", "any", 12.125], ["12,125", "any", 12.125],
    ["1.500 TL.", null, 1500], ["Rs. 500", null, 500], ["15.00-", null, -15], ["\u22121.500", null, -1500], [".50", null, 0.5],
  ] as const)("%s with mark %s -> %s", (s, mark, n) => expect(parseAmount(s, mark)).toBe(n));
  it("finds the decimal mark from the other values", () => {
    expect(decimalMark(["1.500", "225,50"])).toEqual({ mark: ",", ambiguous: null });
    expect(decimalMark(["22.125", "147.5"])).toEqual({ mark: ".", ambiguous: null });
    expect(decimalMark(["1.500", "225"])).toEqual({ mark: null, ambiguous: "1.500" });
    expect(decimalMark(["1.50", "1,50", "2.500"])).toEqual({ mark: null, ambiguous: "2.500" });
    expect(decimalMark(["100", "", "x"])).toEqual({ mark: null, ambiguous: null });
  });
});

describe("dates with month names (Y1)", () => {
  it.each(["1 Nov 2026", "01-Nov-2026", "Nov 1, 2026", "Sun, 1 November 2026", "1 Kasım 2026", "1 Kas 26", "2026 Nov 1", "1 Nov 2026 14:00", "2026/11/01"])("%s", (s) =>
    expect(parseDate(s)).toBe(parseDate("2026-11-01")));
  it("rejects other text", () => {
    for (const s of ["31 Nov 2026", "Nov 2026", "1 Foo 2026", "Mon 1 2026"]) expect(parseDate(s), s).toBeNull();
  });
});

describe("isTotalLabel (Y2)", () => {
  it.each([["Total", true], ["Grand total:", true], ["Subtotal", true], ["Toplam", true], ["TOTAL-77", false], ["BK-1", false], ["", false]])("%s -> %s", (s, v) =>
    expect(isTotalLabel(s)).toBe(v));
});

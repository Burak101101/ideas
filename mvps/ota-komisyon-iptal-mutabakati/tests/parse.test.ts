import { describe, expect, it } from "vitest";
import { nightsBetween, normalizeStatus, parseAmount, parseDate, distinctStatuses } from "@/lib/parse";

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

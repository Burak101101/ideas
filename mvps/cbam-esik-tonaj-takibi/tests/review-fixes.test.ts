import { describe, it, expect } from "vitest";
import { parseCsv, parseMass, parseMassKg, detectNumberFormat, MAX_ROW_G } from "@/lib/csv";
import { annotate, summarize, type EntryLike } from "@/lib/calc";
import { normalizeEori } from "@/lib/profile";

const H = "date,declaration_no,cn_code,net_mass_kg,broker";

describe("K2 — ambiguous thousands separators", () => {
  it("auto: a single separator followed by exactly 3 digits is ambiguous", () => {
    expect(parseMass("1,500")).toEqual({ error: "ambiguous" });
    expect(parseMass("12,000")).toEqual({ error: "ambiguous" });
    expect(parseMass("12.500")).toEqual({ error: "ambiguous" });
    expect(parseMassKg("1,500")).toBeNull();
  });
  it("auto: unambiguous values still parse", () => {
    expect(parseMass("0,500")).toEqual({ g: 500 });
    expect(parseMass("12,5")).toEqual({ g: 12_500 });
    expect(parseMass("1234,000")).toEqual({ g: 1_234_000 });
    expect(parseMass("1,234.5")).toEqual({ g: 1_234_500 });
  });
  it("explicit formats resolve the ambiguity", () => {
    expect(parseMass("1,500", "dot-decimal")).toEqual({ g: 1_500_000 });
    expect(parseMass("12,000", "dot-decimal")).toEqual({ g: 12_000_000 });
    expect(parseMass("1,500", "comma-decimal")).toEqual({ g: 1_500 });
    expect(parseMass("1.500", "comma-decimal")).toEqual({ g: 1_500_000 });
    expect(parseMass("1.234,5", "dot-decimal")).toEqual({ error: "invalid" });
  });
  it("detects the format from unambiguous values in the same file", () => {
    expect(detectNumberFormat(["1,500", "2.750,5"])).toBe("comma-decimal");
    expect(detectNumberFormat(["1,500", "12.25"])).toBe("dot-decimal");
    expect(detectNumberFormat(["1,500", "1,234,567"])).toBe("dot-decimal");
    expect(detectNumberFormat(["1,500", "12,000"])).toBeNull();
    expect(detectNumberFormat(["12,5", "12.5"])).toBeNull();
  });
  it("parseCsv rejects ambiguous rows in auto mode with a clear message", () => {
    const r = parseCsv([H, '2025-03-01,GB1,7318 15 90,"1,500",X', '2025-03-02,GB2,7604 21 00,"12,000",X'].join("\n"), 2025);
    expect(r.rows).toEqual([]);
    expect(r.errors[0]).toMatch(/^Line 2: net mass "1,500" is ambiguous/);
  });
  it("parseCsv with dot-decimal reads 13.5 t", () => {
    const r = parseCsv([H, '2025-03-01,GB1,7318 15 90,"1,500",X', '2025-03-02,GB2,7604 21 00,"12,000",X'].join("\n"), 2025, "dot-decimal");
    expect(r.rows.reduce((s, x) => s + x.massG, 0)).toBe(13_500_000);
  });
  it("parseCsv auto uses evidence from other rows", () => {
    const r = parseCsv([H, '2025-03-01,GB1,7318,"1,500",X', '2025-03-02,GB2,7604,"2,250.5",X'].join("\n"), 2025);
    expect(r.errors).toEqual([]);
    expect(r.rows.map((x) => x.massG)).toEqual([1_500_000, 2_250_500]);
  });
});

describe("K1 — per-row upper limit", () => {
  it("rejects rows above 2 000 t", () => {
    expect(MAX_ROW_G).toBe(2_000_000_000);
    expect(parseMass("2000000")).toEqual({ g: 2_000_000_000 });
    expect(parseMass("2000001")).toEqual({ error: "too-large" });
    expect(parseMass("3000000")).toEqual({ error: "too-large" });
  });
  it("parseCsv reports the row as an error", () => {
    const r = parseCsv([H, "2024-03-01,X1,7208 51 20,3000000,Big", "2024-03-02,X2,7208 51 20,10,Big"].join("\n"), 2024);
    expect(r.rows.map((x) => x.declarationNo)).toEqual(["X2"]);
    expect(r.errors[0]).toMatch(/^Line 2: net mass "3000000" kg is above 2,000 t/);
  });
});

describe("Ö2 — one column per field", () => {
  it("'Declaration date' is the date, not the declaration no.", () => {
    const r = parseCsv("Declaration date,Declaration no,CN code,Net mass,Broker\n2023-02-01,D-77,7318 15 90,500,A", 2023);
    expect(r.rows[0]).toMatchObject({ date: "2023-02-01", declarationNo: "D-77" });
  });
  it("works when the declaration no. column comes first", () => {
    const r = parseCsv("Declaration no,Declaration date,CN code,Net mass,Broker\nD-78,2023-02-01,7318,500,A", 2023);
    expect(r.rows[0]).toMatchObject({ date: "2023-02-01", declarationNo: "D-78" });
  });
});

describe("Ö1 — TARIC vs CN duplicates", () => {
  const e = (id: number, cn: string, decl = "23DE0099"): EntryLike => ({ id, date: "2023-06-01", declarationNo: decl, cnCode: cn, massG: 4_000_000, broker: "B" });
  it("10-digit TARIC and 8-digit CN of the same line are duplicates", () => {
    const rows = annotate([e(1, "7318159000"), e(2, "73181590")]);
    expect(rows[1].duplicateOf).toBe(1);
  });
  it("summary CN breakdown groups by 8-digit CN", () => {
    const s = summarize([e(1, "7616999090", "A"), e(2, "76169990", "B")], 2023, "2023-12-31");
    expect(s.byCn.map((b) => [b.key, b.rows])).toEqual([["76169990", 2]]);
  });
});

describe("Ö3 — EORI", () => {
  it("normalises and validates", () => {
    expect(normalizeEori(" de 1234 5678 ")).toBe("DE12345678");
    expect(normalizeEori("")).toBe("");
    expect(normalizeEori("12345")).toBeNull();
    expect(normalizeEori("DE" + "1".repeat(16))).toBeNull();
  });
});

import { isCanonicalYearParam } from "@/lib/date";
describe("Y2 — year param", () => {
  it("only a missing or exact valid year is canonical", () => {
    expect(isCanonicalYearParam(undefined, 2026)).toBe(true);
    expect(isCanonicalYearParam("2024", 2024)).toBe(true);
    expect(isCanonicalYearParam("abc", 2026)).toBe(false);
    expect(isCanonicalYearParam("1999", 2026)).toBe(false);
    expect(isCanonicalYearParam(["2024", "2025"], 2024)).toBe(false);
  });
});

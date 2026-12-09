import { describe, it, expect } from "vitest";
import { annotate, summarize, THRESHOLD_G, type EntryLike } from "@/lib/calc";

const e = (id: number, date: string, decl: string, cn: string, kg: number, broker = "A"): EntryLike => ({
  id, date, declarationNo: decl, cnCode: cn, massG: Math.round(kg * 1000), broker,
});

describe("annotate (duplicates + scope)", () => {
  it("marks an exact repeat (same declaration, CN and mass) as duplicate of the first", () => {
    const rows = annotate([e(1, "2026-01-01", "D1", "7318", 100), e(2, "2026-01-01", "d1 ", "7318", 100), e(3, "2026-01-02", "D2", "7318", 100)]);
    expect(rows.map((r) => r.duplicateOf)).toEqual([null, 1, null]);
    expect(rows.map((r) => r.counted)).toEqual([true, false, true]);
  });
  it("same declaration + CN but different mass is counted but flagged for checking", () => {
    const rows = annotate([e(1, "2026-01-01", "D1", "7318", 100), e(2, "2026-01-01", "D1", "7318", 40)]);
    expect(rows[1]).toMatchObject({ duplicateOf: null, counted: true, sameDeclAs: 1 });
  });
  it("rows without a declaration number are never duplicates", () => {
    const rows = annotate([e(1, "2026-01-01", "", "7318", 100), e(2, "2026-01-01", "", "7318", 100)]);
    expect(rows.every((r) => r.counted)).toBe(true);
  });
  it("out-of-scope rows are not counted", () => {
    expect(annotate([e(1, "2026-01-01", "D", "0901", 300)])[0]).toMatchObject({ counted: false, inScope: false });
  });
});

describe("summarize", () => {
  it("totals, remaining, breakdowns", () => {
    const s = summarize(
      [e(1, "2026-01-10", "A", "7318", 20000, "Alpha"), e(2, "2026-02-10", "B", "7601", 12000, "Beta"), e(3, "2026-03-10", "C", "2523", 10000, "Alpha"), e(4, "2026-03-10", "C", "2523", 10000, "Alpha"), e(5, "2026-03-11", "Z", "0901", 999, "Beta")],
      2026, "2026-06-30",
    );
    expect(s.countedG).toBe(42_000_000);
    expect(s.remainingG).toBe(8_000_000);
    expect(s.pct).toBeCloseTo(84);
    expect(s.duplicateCount).toBe(1);
    expect(s.notCountedG).toBe(999_000);
    expect(s.bySector).toEqual([
      { key: "iron_steel", label: "Iron & steel", massG: 20_000_000, rows: 1 },
      { key: "aluminium", label: "Aluminium", massG: 12_000_000, rows: 1 },
      { key: "cement", label: "Cement", massG: 10_000_000, rows: 1 },
    ]);
    expect(s.byBroker).toEqual([
      { key: "Alpha", label: "Alpha", massG: 30_000_000, rows: 2 },
      { key: "Beta", label: "Beta", massG: 12_000_000, rows: 1 },
    ]);
    expect(s.byCn.map((c) => [c.key, c.massG])).toEqual([["2523", 10_000_000], ["7318", 20_000_000], ["7601", 12_000_000]]);
    expect(s.warning).toBe(true);
    expect(s.atRisk).toBe(true);
  });

  it("forecast: pace over elapsed days projects the crossing date", () => {
    // 25 t by 31 Mar (90 days) → 25/90 t/day → 25 t more in 90 days → 29 Jun
    const s = summarize([e(1, "2026-01-05", "A", "7318", 25000)], 2026, "2026-03-31");
    expect(s.forecast).toEqual({ kind: "projected", date: "2026-06-29", withinYear: true, perMonthG: expect.any(Number) });
    expect(s.atRisk).toBe(true); // projected crossing within the year
    expect(s.warning).toBe(false);
  });

  it("forecast beyond year end is not a risk", () => {
    const s = summarize([e(1, "2026-01-05", "A", "7318", 5000)], 2026, "2026-06-30");
    expect(s.forecast.kind).toBe("projected");
    if (s.forecast.kind === "projected") expect(s.forecast.withinYear).toBe(false);
    expect(s.atRisk).toBe(false);
  });

  it("exceeded: reports the date and declaration of the crossing row", () => {
    const s = summarize([e(1, "2026-01-05", "A", "7318", 30000), e(2, "2026-02-05", "B", "7318", 15000), e(3, "2026-03-05", "C", "7601", 10000)], 2026, "2026-04-01");
    expect(s.forecast).toEqual({ kind: "exceeded", date: "2026-03-05", declarationNo: "C" });
    expect(s.remainingG).toBe(0);
    expect(s.atRisk).toBe(true);
  });

  it("empty year has no forecast", () => {
    expect(summarize([], 2026, "2026-05-01").forecast).toEqual({ kind: "none" });
  });

  it("closed year (asOf after year) gives final total, no projection", () => {
    const s = summarize([e(1, "2025-01-05", "A", "7318", 10000)], 2025, "2026-05-01");
    expect(s.forecast).toEqual({ kind: "closed" });
  });

  it("asOf is moved forward to the latest row date", () => {
    // row dated after "today": pace uses 2026-03-31 as the end of the period
    const s = summarize([e(1, "2026-03-31", "A", "7318", 25000)], 2026, "2026-01-01");
    expect(s.forecast).toMatchObject({ kind: "projected", date: "2026-06-29" });
  });

  it("threshold is 50 t", () => {
    expect(THRESHOLD_G).toBe(50_000_000);
  });
});

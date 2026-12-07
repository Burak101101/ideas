import { describe, it, expect } from "vitest";
import { opHours, quoteTotals, variancePct, actualTotals } from "@/lib/calc";

const cnc = { setupHours: 1, cycleHours: 0.25, rateCents: 7500 };
const al = { qtyPerPart: 0.5, unitPriceCents: 400 };

describe("opHours", () => {
  it("is setup + quantity × cycle", () => {
    expect(opHours(cnc, 100)).toBe(26);
  });
});

describe("quoteTotals", () => {
  it("matches the acceptance example: 75 + 100×0.25×75 = 1950 machine cost", () => {
    const t = quoteTotals({ quantity: 100, marginPct: 20, operations: [cnc], materials: [al] });
    expect(t.machineCents).toBe(195000);
    expect(t.materialCents).toBe(20000); // 0.5 kg × 100 × $4
    expect(t.costCents).toBe(215000);
    expect(t.perPartCents).toBe(2580); // 2150 × 1.2 / 100
    expect(t.priceCents).toBe(258000);
    expect(t.profitCents).toBe(43000);
  });
  it("rounds the per-part price up to a cent so unit price × quantity equals the total", () => {
    const t = quoteTotals({ quantity: 3, marginPct: 0, operations: [{ setupHours: 0, cycleHours: 0, rateCents: 0 }], materials: [{ qtyPerPart: 1, unitPriceCents: 333 }] });
    expect(t.costCents).toBe(999);
    const t2 = quoteTotals({ quantity: 3, marginPct: 10, operations: [], materials: [{ qtyPerPart: 1, unitPriceCents: 333 }] });
    // 999 × 1.1 = 1098.9 → 366.3 per part → 367
    expect(t2.perPartCents).toBe(367);
    expect(t2.priceCents).toBe(1101);
  });
  it("does not add a cent for exact divisions affected by float noise", () => {
    const t = quoteTotals({ quantity: 10, marginPct: 10, operations: [], materials: [{ qtyPerPart: 1, unitPriceCents: 100 }] });
    expect(t.perPartCents).toBe(110);
  });
  it("handles an empty quote", () => {
    const t = quoteTotals({ quantity: 5, marginPct: 20, operations: [], materials: [] });
    expect(t.costCents).toBe(0);
    expect(t.priceCents).toBe(0);
  });
});

describe("variancePct", () => {
  it("is positive when the job took longer than quoted", () => {
    expect(variancePct(26, 32)).toBeCloseTo(23.077, 2);
  });
  it("is negative when it took less", () => {
    expect(variancePct(10, 8)).toBeCloseTo(-20);
  });
  it("is null without an estimate", () => {
    expect(variancePct(0, 5)).toBeNull();
  });
});

describe("actualTotals", () => {
  it("computes actual cost with the quoted rates and compares to the price", () => {
    const quoted = quoteTotals({ quantity: 100, marginPct: 20, operations: [cnc], materials: [al] });
    const a = actualTotals({
      quantity: 100,
      operations: [{ ...cnc, actualHours: 32 }],
      materials: [{ ...al, actualCostCents: 25000 }],
      quoted,
    });
    expect(a.complete).toBe(true);
    expect(a.machineCents).toBe(240000);
    expect(a.materialCents).toBe(25000);
    expect(a.costCents).toBe(265000);
    expect(a.profitCents).toBe(258000 - 265000);
    expect(a.costVariancePct).toBeCloseTo((265000 - 215000) / 215000 * 100);
  });
  it("is incomplete when an operation has no actual time", () => {
    const quoted = quoteTotals({ quantity: 1, marginPct: 0, operations: [cnc], materials: [] });
    const a = actualTotals({ quantity: 1, operations: [{ ...cnc, actualHours: null }], materials: [], quoted });
    expect(a.complete).toBe(false);
  });
});

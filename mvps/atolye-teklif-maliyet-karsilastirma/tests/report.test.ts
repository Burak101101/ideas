import { describe, it, expect } from "vitest";
import { winRate, buildReport, type CompletedJob } from "@/lib/report";

describe("winRate", () => {
  it("is won / decided and ignores open quotes", () => {
    expect(winRate(["won", "lost", "sent", "draft"])).toEqual({ won: 1, lost: 1, open: 2, ratePct: 50 });
  });
  it("is null when nothing is decided", () => {
    expect(winRate(["sent"]).ratePct).toBeNull();
  });
});

const job = (id: number, actual: number, priceCents: number, matEst = 0, matAct = 0, machine = "CNC-1"): CompletedJob => ({
  id,
  number: `Q-${id}`,
  customer: `C${id}`,
  quantity: 100,
  priceCents,
  operations: [{ machineName: machine, setupHours: 1, cycleHours: 0.25, rateCents: 7500, actualHours: actual }],
  materials: matEst ? [{ qtyPerPart: matEst / 100 / 100, unitPriceCents: 100, actualCostCents: matAct }] : [],
});

describe("buildReport", () => {
  it("averages time overrun per machine weighted by hours", () => {
    const r = buildReport([job(1, 32, 258000), job(2, 26, 258000)]);
    const cnc = r.machines.find((m) => m.machineName === "CNC-1")!;
    expect(cnc.operations).toBe(2);
    expect(cnc.estimatedHours).toBe(52);
    expect(cnc.actualHours).toBe(58);
    expect(cnc.variancePct).toBeCloseTo(6 / 52 * 100);
  });
  it("lists jobs where actual cost exceeded the quoted price, worst first", () => {
    const r = buildReport([job(1, 40, 258000), job(2, 26, 258000), job(3, 50, 258000)]);
    // job 1: 40h × 75 = 3000 > 2580 ; job 3: 3750
    expect(r.losing.map((j) => j.number)).toEqual(["Q-3", "Q-1"]);
    expect(r.jobs).toHaveLength(3);
    expect(r.losing[0].profitCents).toBe(258000 - 375000);
  });
  it("summarises material cost variance", () => {
    const r = buildReport([job(1, 26, 300000, 10000, 12000)]);
    expect(r.materials.estimatedCents).toBe(10000);
    expect(r.materials.actualCents).toBe(12000);
    expect(r.materials.variancePct).toBeCloseTo(20);
  });
  it("sorts machines by worst overrun", () => {
    const r = buildReport([job(1, 32, 258000, 0, 0, "Lathe"), job(2, 20, 258000, 0, 0, "CNC-1")]);
    expect(r.machines.map((m) => m.machineName)).toEqual(["Lathe", "CNC-1"]);
  });
  it("is empty without completed jobs", () => {
    const r = buildReport([]);
    expect(r.machines).toEqual([]);
    expect(r.losing).toEqual([]);
    expect(r.materials.variancePct).toBeNull();
  });
});

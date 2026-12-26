import { describe, expect, it } from "vitest";
import { compute } from "@/lib/calc";
import { newLease, newLine, newStatement } from "@/lib/state";
import { sampleState } from "@/lib/sample";
import type { Lease, Statement } from "@/lib/types";

const lease = (o: Partial<Lease> = {}) => newLease({ id: "L", tenantSqft: "2,000", buildingSqft: "20,000", ...o });
const st = (rows: [string, string][], o: Partial<Statement> = {}) =>
  newStatement("L", { year: "2025", lines: rows.map(([name, amount]) => newLine({ name, amount })), ...o });
const run = (l: Lease, s: Statement, others: Statement[] = []) => compute(l, s, [s, ...others]);
const kinds = (r: ReturnType<typeof run>) => r.items.map((i) => [i.kind, i.amount]);

describe("acceptance rules", () => {
  it("10% of $100,000 is $10,000; $12,000 billed leaves $2,000", () => {
    const r = run(lease(), st([["Maintenance", "100,000"]], { claimed: "12000" }));
    expect([r.correct, r.over]).toEqual([1_000_000, 200_000]);
    expect(kinds(r)).toEqual([["rate", 200_000]]);
    expect(r.items[0].detail).toContain("12.00%");
  });
  it("an excluded line adds its tenant share", () => {
    const r = run(lease({ exclusions: "roof replacement" }), st([["Cleaning", "50,000"], ["Roof Replacement", "20,000"]], { claimed: "7,000" }));
    expect(r.lines[1]).toMatchObject({ excluded: true, share: 200_000 });
    expect([r.correct, r.over]).toEqual([500_000, 200_000]);
    expect(kinds(r)).toEqual([["excluded", 200_000]]);
  });
  it("5% cap on $50,000 with $56,000 is $3,500 over, $350 for the tenant", () => {
    const r = run(lease({ capPct: "5" }), st([["Cleaning", "56,000"], ["Property tax", "10,000"]], { claimed: "6,600", priorControllable: "50,000" }));
    expect(r.capOver).toBe(350_000);
    expect(r.over).toBe(35_000);
    expect(r.lines.map((l) => l.inCapOverrun)).toEqual([true, false]);
  });
});

it("all three findings add up to the difference (sample data)", () => {
  const s = sampleState("2026-12-26");
  const r = compute(s.leases[0], s.statements[0], s.statements);
  expect(kinds(r)).toEqual([["excluded", 200_000], ["cap", 35_000], ["rate", 256_000]]);
  expect([r.correct, r.over]).toEqual([1_045_000, 491_000]);
  expect(r.balance).toEqual({ claimed: 396_000, correct: -95_000, paid: 1_140_000 });
});

describe("no false accusations", () => {
  it("excluded line listed but not billed: nothing to dispute", () => {
    const r = run(lease({ exclusions: "roof" }), st([["Cleaning", "50,000"], ["Roof", "20,000"]], { claimed: "5,000" }));
    expect(r.over).toBe(0);
    expect(kinds(r)).toEqual([["excluded", 200_000], ["offset", -200_000]]);
  });
  it("sub-dollar difference is rounding", () => {
    const r = run(lease(), st([["Cleaning", "50,000"]], { claimed: "5,000.40" }));
    expect(r.over).toBe(0);
    expect(kinds(r)).toEqual([["rounding", 40]]);
  });
  it("billed less than the lease share", () => expect(run(lease(), st([["Cleaning", "50,000"]], { claimed: "4,000" })).over).toBe(0));
  it("an excluded line is not also counted in the cap", () => {
    const r = run(lease({ capPct: "5", exclusions: "roof" }), st([["Cleaning", "50,000"], ["Roof", "20,000"]], { claimed: "7,000", priorControllable: "50,000" }));
    expect(r.capOver).toBe(0);
  });
  it("the share written in the lease wins over floor area", () => {
    const r = run(lease({ fixedShare: "12%" }), st([["Cleaning", "100,000"]], { claimed: "12,000" }));
    expect(r.over).toBe(0);
  });
  it("a line can be marked allowed by hand", () => {
    const s = st([["Roof", "20,000"]], { claimed: "2,000" });
    s.lines[0].excluded = "no";
    expect(run(lease({ exclusions: "roof" }), s).over).toBe(0);
  });
});

it("a correct stated percentage with a higher bill is unexplained, not a rate error", () => {
  const r = run(lease(), st([["Cleaning", "100,000"]], { claimed: "11,000", statedPct: "10" }));
  expect(kinds(r)).toEqual([["unexplained", 100_000]]);
});

describe("incomplete input never gives a verdict", () => {
  it("unreadable amount", () => {
    const r = run(lease(), st([["Cleaning", "12.345,67"]], { claimed: "12,000" }));
    expect(r.correct).toBeNull();
    expect(r.issues[0]).toContain("Cleaning");
  });
  it("missing or impossible areas", () => {
    expect(run(lease({ buildingSqft: "" }), st([["a", "1"]])).issues).toHaveLength(1);
    expect(run(lease({ tenantSqft: "30000" }), st([["a", "1"]])).issues[0]).toContain("larger");
  });
  it("negative claimed amount", () => expect(run(lease(), st([["a", "1"]], { claimed: "-5" })).issues).toHaveLength(1));
  it("cap without last year's figure is reported as unchecked", () => {
    const r = run(lease({ capPct: "5" }), st([["Cleaning", "56,000"]], { claimed: "5,600" }));
    expect(r.warnings[0]).toContain("cap was not checked");
    expect(r.over).toBe(0);
  });
});

describe("last year's statement", () => {
  const prev = st([["Cleaning", "50,000"], ["Property tax", "9,000"], ["Roof", "7,000"]], { id: "prev", year: "2024" });
  const l = lease({ capPct: "5", exclusions: "roof" });
  it("supplies the controllable total", () => {
    const r = run(l, st([["Cleaning", "56,000"]], { claimed: "5,600" }), [prev]);
    expect(r.prior).toEqual({ amount: 5_000_000, source: "last-year" });
    expect(r.over).toBe(35_000);
  });
  it("a typed figure wins", () => expect(run(l, st([["Cleaning", "56,000"]], { priorControllable: "60,000" }), [prev]).prior?.source).toBe("typed"));
  it("another lease's statement is not used", () => expect(run(l, st([["Cleaning", "56,000"]]), [{ ...prev, leaseId: "X" }]).prior).toBeNull());
});

it("items always sum to billed minus correct", () => {
  for (let i = 1; i < 200; i++) {
    const r = run(
      lease({ tenantSqft: String(1000 + i * 7), buildingSqft: "23,457", capPct: "3", exclusions: "roof" }),
      st([["Cleaning", String(10_000 + i * 131.37)], ["Tax", String(i * 97.11)], ["Roof", String(i * 55.55)]], { claimed: String(800 + i * 11.13), priorControllable: "9,000", statedPct: i % 2 ? "7.5" : "" }),
    );
    expect(r.items.reduce((n, x) => n + x.amount, 0)).toBe(r.diff);
  }
});

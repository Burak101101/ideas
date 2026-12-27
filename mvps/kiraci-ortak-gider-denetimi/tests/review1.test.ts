import { describe, expect, it } from "vitest";
import { compute } from "@/lib/calc";
import { deadline } from "@/lib/dates";
import { letterTemplate } from "@/lib/letter";
import { parsePastedLines } from "@/lib/parse";
import { newLease, newLine, newStatement, sanitize, termsOf } from "@/lib/state";
import type { Lease, Statement } from "@/lib/types";

const lease = (o: Partial<Lease> = {}) => newLease({ id: "L", tenantSqft: "2,000", buildingSqft: "20,000", ...o });
const third = (o: Partial<Lease> = {}) => lease({ buildingSqft: "30,000", ...o });
const st = (rows: [string, string][], o: Partial<Statement> = {}) =>
  newStatement("L", { year: "2025", lines: rows.map(([name, amount]) => newLine({ name, amount })), ...o });
const run = (l: Lease, s: Statement) => compute(l, s, [s]);
const kinds = (r: ReturnType<typeof run>) => r.items.map((i) => [i.kind, i.amount]);
const letter = (l: Lease, s: Statement) => letterTemplate(l, s, run(l, s), "2026-12-27");
const COSTS: [string, string][] = [["Cleaning", "400,000"], ["Security", "100,000"]];

describe("Ö1: a rounded share is not an overcharge", () => {
  it.each(["6.67", "6.670", "6.667", ""])("stated %s", (statedPct) => {
    const claimed = statedPct === "6.667" ? "33,335" : "33,350";
    const s = st(COSTS, { claimed, statedPct });
    const r = run(third(), s);
    expect(r.over).toBe(0);
    expect(r.items.map((i) => i.kind)).toEqual(["rounding"]);
    expect(r.items[0].detail).toContain("rounded");
    expect(letter(third(), s)).toContain("Re: Request for records");
  });
  it("stated 6.67 but billed on the exact share", () => expect(run(third(), st(COSTS, { claimed: "33,333.33", statedPct: "6.67" })).items).toEqual([]));
  it("rounded share with an excluded line left out of the bill", () => {
    const r = run(third({ exclusions: "roof" }), st([...COSTS, ["Roof", "60,000"]], { claimed: "33,350", statedPct: "6.67" }));
    expect([r.over, r.notBilled]).toEqual([0, ["Roof"]]);
  });
  it("a real finding next to a rounded share is still found", () => {
    const r = run(third({ exclusions: "roof" }), st([...COSTS, ["Roof", "60,000"]], { claimed: "37,352", statedPct: "6.67" }));
    expect(kinds(r)).toEqual([["excluded", 400_000], ["rounding", 1_867]]);
    expect(r.over).toBe(401_867);
  });
  it("6.70 for 6.6667 is a different share", () => expect(kinds(run(third(), st(COSTS, { claimed: "33,500", statedPct: "6.7" })))).toEqual([["rate", 16_667]]));
  it("a stated rounded share does not hide an unexplained amount", () =>
    expect(run(third(), st(COSTS, { claimed: "34,000", statedPct: "6.67" })).items.map((i) => i.kind)).toEqual(["rounding", "unexplained"]));
});

describe("Ö2: pasted text", () => {
  const one = (t: string) => parsePastedLines(t);
  it.each([
    ["Landscaping $18,000.00 10.00% $1,800.00", "Landscaping", "$18,000.00"],
    ["Security 14,000.00 1,400.00", "Security", "14,000.00"],
    ["Security 14000 1400.5", "Security", "14000"],
    ["Suite 200 cleaning $ 900.00 $ 90.00", "Suite 200 cleaning", "$900.00"],
    ["Building 7 $1,800.00 $180.00", "Building 7", "$1,800.00"],
    ["Parking lot - 14,000", "Parking lot", "14,000"],
    ["Credit (500.00) (50.00)", "Credit", "(500.00)"],
    ["Admin fee (5%) 12,000", "Admin fee (5%)", "12,000"],
    ["Pest control\t2000", "Pest control", "2000"],
  ])("%s", (row, name, amount) => expect(one(row)).toMatchObject({ lines: [{ name, amount }], skipped: [], unclear: [] }));
  it.each(["CAM total 32,000", "Total expenses\t32,000", "Operating costs subtotal: 5,000", "Reconciliation 2025", "Reconciliation\t2025", "Page 2", "Springfield, IL 62701", "Your pro rata share 3,200", "Balance due $200.00"])(
    "skips %s", (row) => expect(one(row)).toMatchObject({ lines: [], skipped: [row.replace("\t", " ")] }));
  it.each(["Landscaping 1,800 18,000", "Landscaping 10.00% $1,800.00", "Parking lot 2 14,000", "Landscaping\t1,800\t18,000"])(
    "reports %s as unclear", (row) => expect(one(row)).toMatchObject({ lines: [], unclear: [row.replace(/\t/g, "  ")] }));
  it("says when it had to pick a column", () => {
    expect(one("A 100.00 10.00").several).toBe(true);
    expect(one("A 100.00").several).toBe(false);
  });
});

describe("Ö3: part of a year", () => {
  const s = (o: Partial<Statement>) => st([["Cleaning", "100,000"]], o);
  it("6 months at 12% instead of 10% is $1,000 too much", () => {
    const r = run(lease(), s({ claimed: "6,000", occupied: "6", statedPct: "12" }));
    expect([r.correct, r.over]).toEqual([500_000, 100_000]);
    expect(kinds(r)).toEqual([["rate", 100_000]]);
    expect(run(lease(), s({ claimed: "6,000", occupied: "6" })).items[0].detail).toContain("12.00%");
  });
  it("the letter states the period", () => {
    const x = s({ claimed: "6,000", occupied: "6", statedPct: "12" });
    expect(letter(lease(), x)).toContain("lease share of 10.00% for 6 of 12 months");
  });
  it("counts days, with leap years", () => {
    expect(run(lease(), s({ claimed: "1", occupied: "73", occupiedUnit: "days" })).correct).toBe(200_000);
    expect(run(lease(), s({ year: "2024", claimed: "1", occupied: "183", occupiedUnit: "days" })).correct).toBe(500_000);
  });
  it("a full year billed for half a year", () => {
    expect(kinds(run(lease(), s({ claimed: "10,000", occupied: "6" })))).toEqual([["period", 500_000]]);
    expect(kinds(run(lease(), s({ claimed: "12,000", occupied: "6", statedPct: "12" })))).toEqual([["rate", 100_000], ["period", 600_000]]);
  });
  it("months against days is not an overcharge", () => {
    const r = run(lease(), s({ claimed: "5,041.10", occupied: "6" }));
    expect([r.over, r.diff]).toEqual([0, 4_110]);
  });
  it("excluded and cap findings are prorated too", () => {
    const r = run(lease({ capPct: "5", exclusions: "roof" }), st([["Cleaning", "56,000"], ["Roof", "20,000"]], { claimed: "3,800", priorControllable: "50,000", occupied: "6" }));
    expect(kinds(r)).toEqual([["excluded", 100_000], ["cap", 17_500]]);
  });
  it("without the period, a low bill asks about it; with it, it does not", () => {
    expect(run(lease(), s({ claimed: "6,000" })).askPeriod).toBe(true);
    expect(run(lease(), s({ claimed: "10,000", statedPct: "12" })).askPeriod).toBe(true);
    expect(run(lease(), s({ claimed: "4,000", occupied: "6" })).askPeriod).toBe(false);
    expect(run(lease(), s({ claimed: "4,000", occupied: "12" })).askPeriod).toBe(false);
    expect(run(lease(), s({ claimed: "12,000" })).askPeriod).toBe(false);
    expect(run(lease(), s({ claimed: "8,000", statedPct: "8" })).askPeriod).toBe(false);
  });
  it.each([["0", ""], ["13", ""], ["x", ""], ["366", "days"]])("rejects %s %s", (occupied, occupiedUnit) =>
    expect(run(lease(), s({ claimed: "1", occupied, occupiedUnit })).issues).toHaveLength(1));
});

describe("Y3: only what was billed is disputed", () => {
  it("a wrong share on a bill that already leaves out the excluded line", () => {
    const l = lease({ exclusions: "roof" });
    const s = st([["Cleaning", "100,000"], ["Roof", "20,000"]], { claimed: "12,000", statedPct: "12" });
    const r = run(l, s);
    expect(kinds(r)).toEqual([["rate", 200_000]]);
    expect(r.notBilled).toEqual(["Roof"]);
    expect(letter(l, s)).not.toMatch(/Roof|left out/);
  });
  it("rounding is not a numbered point", () => {
    const l = lease({ tenantSqft: "1,850", buildingSqft: "27,400" });
    const t = letter(l, st([["Cleaning", "224,400"]], { claimed: "16,381.90", statedPct: "7.3" }));
    expect(t).toContain("1. Wrong share percentage");
    expect(t).not.toMatch(/^2\. /m);
    expect(t).toMatch(/^Rounding: /m);
  });
});

describe("Y4: terms kept with a statement", () => {
  const old = lease({ disputeDays: "60", exclusions: "roof" });
  const s = st([["Cleaning", "100,000"]], { claimed: "10,000", received: "2026-12-01", terms: termsOf(old) });
  const now = { ...old, tenantSqft: "1,000", disputeDays: "30" };
  it("ignores later lease changes until released", () => {
    expect(run(now, s).over).toBe(0);
    expect(deadline(now, s, "2026-12-27").due).toBe("2027-01-30");
    expect(run(now, { ...s, terms: null }).over).toBe(500_000);
  });
  it("survives a backup and repairs bad data", () => {
    const round = (terms: unknown) => sanitize({ leases: [old], statements: [{ ...s, terms }] })!.statements[0].terms;
    expect(round(s.terms)).toEqual(s.terms);
    expect(round("x")).toBeNull();
    expect(round({ capPct: 5 })).toMatchObject({ capPct: "5", tenantSqft: "" });
  });
});

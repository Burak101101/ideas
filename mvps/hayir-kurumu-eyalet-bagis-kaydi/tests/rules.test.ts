import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { totalsByState, verdict } from "@/lib/aggregate";
import { parseDonations } from "@/lib/csv";
import { RULES, RULES_BY_CODE } from "@/lib/rules";
import { US_STATES } from "@/lib/states";

describe("rule table", () => {
  it("covers at least 10 states, each with an official https source and documents", () => {
    expect(RULES.length).toBeGreaterThanOrEqual(10);
    expect(new Set(RULES.map((r) => r.code)).size).toBe(RULES.length);
    for (const r of RULES) {
      expect(r.code in US_STATES).toBe(true);
      expect(r.sourceUrl).toMatch(/^https:\/\//);
      expect(r.documents.length).toBeGreaterThan(0);
      for (const s of r.sources) expect(s.url).toMatch(/^https:\/\//);
      if (r.renewal.kind === "after-fye") expect(r.renewal.month).toBeGreaterThanOrEqual(1);
    }
  });
  it("Ö2: states that need a filing below the limit say so, with a source", () => {
    const ex = Object.fromEntries(RULES.filter((r) => r.exemptionFiling).map((r) => [r.code, r.exemptionFiling!.repeat]));
    expect(ex).toEqual({ CT: "once", NY: "yearly", MD: "yearly", VA: "once" });
    for (const r of RULES) if (r.exemptionFiling) expect(r.exemptionFiling.sourceUrl).toMatch(/^https:\/\//);
  });
  it("Connecticut: $50 fee, $25/month late fee, 11 months after FYE", () => {
    const ct = RULES_BY_CODE.CT;
    expect(ct.fee.renewalUsd).toBe(50);
    expect(ct.lateFee.perMonthUsd).toBe(25);
    expect(ct.renewal).toEqual({ kind: "after-fye", month: 11, day: "end" });
  });
});

describe("example file", () => {
  const csv = readFileSync(new URL("../public/example-donations.csv", import.meta.url), "utf8");
  const r = parseDonations(csv);
  it("parses with auto-detected columns", () => {
    expect(r.fatal).toBeNull();
    expect(r.columns).toEqual({ date: 1, amount: 3, state: 5 });
    expect(r.donations).toHaveLength(23);
    expect(r.errors).toHaveLength(1);
  });
  it("totals and verdicts per state (last 12 months to 2026-12-11)", () => {
    const { totals, outside } = totalsByState(r.donations, "2026-12-11");
    expect(outside).toBe(1);
    expect(totals).toEqual([
      { state: "CT", cents: 52_500_00, count: 10 },
      { state: "NY", cents: 12_000_00, count: 8 },
      { state: "TX", cents: 3_000_00, count: 4 },
    ]);
    expect(totals.map((t) => verdict(t.cents, RULES_BY_CODE[t.state], t.count))).toEqual(["register", "below-filing", "no-rule"]);
  });
});

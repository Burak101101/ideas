import { describe, expect, it } from "vitest";
import { dcvReuseDays, maxLifetime, projectRenewals, dcvStatus, workload } from "@/lib/rules";

const base = { expiresOn: "2027-02-01", dcvOn: "2026-12-01", lifetimeRule: "auto", windowDays: 30 };

describe("lifetime schedule", () => {
  it("follows the CA/B Forum dates", () => {
    expect(maxLifetime("2026-03-14", "auto")).toBe(398);
    expect(maxLifetime("2026-03-15", "auto")).toBe(200);
    expect(maxLifetime("2027-03-14", "auto")).toBe(200);
    expect(maxLifetime("2027-03-15", "auto")).toBe(100);
    expect(maxLifetime("2029-03-15", "auto")).toBe(47);
  });
  it("a fixed rule never exceeds the allowed maximum", () => {
    expect(maxLifetime("2026-12-14", "100")).toBe(100);
    expect(maxLifetime("2027-06-01", "200")).toBe(100);
    expect(maxLifetime("2026-12-14", "47")).toBe(47);
  });
  it("DCV reuse periods", () => {
    expect(dcvReuseDays("2026-12-14")).toBe(200);
    expect(dcvReuseDays("2027-03-15")).toBe(100);
    expect(dcvReuseDays("2029-03-15")).toBe(10);
  });
});

describe("projectRenewals", () => {
  it("cert expiring 2027-02-01: first renewal on the 200-day rule, next one on the 100-day rule", () => {
    const p = projectRenewals(base, "2026-12-14");
    expect(p[0]).toMatchObject({ renewOn: "2027-01-02", lifetime: 200, newExpiresOn: "2027-07-21", overdue: false });
    expect(p[1]).toMatchObject({ renewOn: "2027-06-21", lifetime: 100, newExpiresOn: "2027-09-29" });
    expect(p[1].rule).toContain("100");
    // every renewal stays inside the 24-month horizon
    expect(p.at(-1)!.renewOn <= "2028-12-14").toBe(true);
    expect(p.length).toBeGreaterThan(5);
  });
  it("needs DCV at each renewal once the reuse period is shorter than the gap", () => {
    const p = projectRenewals(base, "2026-12-14");
    expect(p[0].dcvNeeded).toBe(false); // 32 days after last DCV
    expect(p[1].dcvNeeded).toBe(true); // 202 days > 100
  });
  it("expired certificate renews today and is overdue", () => {
    const p = projectRenewals({ ...base, expiresOn: "2026-12-01" }, "2026-12-14");
    expect(p[0]).toMatchObject({ renewOn: "2026-12-14", overdue: true });
  });
  it("renewal window is capped at half the lifetime for short certificates", () => {
    const p = projectRenewals({ ...base, expiresOn: "2029-04-01", lifetimeRule: "auto" }, "2029-03-20");
    // window already open: renew today; 47-day certificate, next window 30 capped to 23 days
    expect(p[0]).toMatchObject({ renewOn: "2029-03-20", lifetime: 47, newExpiresOn: "2029-05-06", overdue: false });
    expect(p[1].renewOn).toBe("2029-04-13");
  });
  it("missing DCV date always needs validation", () => {
    expect(projectRenewals({ ...base, dcvOn: null }, "2026-12-14")[0].dcvNeeded).toBe(true);
  });
});


describe("dcvStatus", () => {
  it("flags a DCV older than the reuse period at the next renewal", () => {
    expect(dcvStatus({ ...base, dcvOn: "2026-05-01" }, "2026-12-14").needed).toBe(true);
    expect(dcvStatus({ ...base, dcvOn: "2026-12-01" }, "2026-12-14").needed).toBe(false);
    expect(dcvStatus({ ...base, dcvOn: null }, "2026-12-14").needed).toBe(true);
  });
  it("reports the age at renewal and the limit", () => {
    const s = dcvStatus({ ...base, dcvOn: "2026-05-01" }, "2026-12-14");
    expect(s.ageAtRenewal).toBe(246);
    expect(s.limit).toBe(200);
  });
});

describe("workload", () => {
  it("counts manual replacements per client per month", () => {
    const certs = [
      { ...base, devices: [{ client: "Acme" }, { client: "Acme" }, { client: "Beta" }] },
      { ...base, expiresOn: "2027-04-01", devices: [{ client: "Beta" }] },
    ];
    const w = workload(certs, "2026-12-14");
    expect(w.months.length).toBe(24);
    expect(w.months[0]).toBe("2026-12");
    expect(w.clients).toEqual(["Acme", "Beta"]);
    expect(w.counts["2027-01"]).toEqual({ Acme: 2, Beta: 1 });
    expect(w.counts["2027-03"]).toEqual({ Beta: 1 });
    expect(w.totals["Acme"]).toBeGreaterThan(2);
  });
  it("certificates without devices add nothing", () => {
    expect(workload([{ ...base, devices: [] }], "2026-12-14").clients).toEqual([]);
  });
});

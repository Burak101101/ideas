import { describe, expect, it } from "vitest";
import { icsEvents, lateFeeText, renewals } from "@/lib/calendar";
import { buildIcs } from "@/lib/ics";
import { emptyState } from "@/lib/storage";
import { ruleCT, ruleExemptOnce, ruleExemptYearly, ruleFye } from "./fixtures";

const rules = { CT: ruleCT, NY: ruleFye };
const today = "2026-12-11";

describe("renewals", () => {
  const s = { ...emptyState(), registrations: { CT: { lastFiled: "2025-11-11" }, NY: { lastFiled: "2026-02-11" }, TX: { lastFiled: "2026-06-01" }, PA: { lastFiled: "" } } };
  const list = renewals(s, rules, today);
  it("sorts by due date and buckets", () => {
    expect(list.map((r) => [r.code, r.due, r.bucket])).toEqual([
      ["CT", "2026-11-11", "overdue"],
      ["NY", "2027-02-11", "soon"],
      ["TX", "2027-06-01", "later"],
      ["PA", null, "missing"],
    ]);
  });
  it("estimates late fees only for overdue flat-fee rules", () => {
    expect(list[0].lateFeeUsd).toBe(25);
    expect(lateFeeText(list[0])).toBe("$25 (1 month × $25)");
    expect(list[1].lateFeeUsd).toBeNull();
    expect(lateFeeText(list[1])).toBeNull();
  });
  it("flags approximate dates (no FYE set, or no rule)", () => {
    expect(list[1].approximate).toBe(true);
    expect(list[2].approximate).toBe(true);
    expect(list[0].approximate).toBe(false);
  });
  it("builds one calendar event per known due date", () => {
    const ev = icsEvents(list);
    expect(ev).toHaveLength(3);
    expect(ev[0]).toMatchObject({ uid: "CT-2026-11-11@donor-state-register", summary: "Charity registration renewal due: Connecticut" });
    expect(ev[0].description).toContain("IRS Form 990");
    expect(buildIcs(ev, new Date()).match(/BEGIN:VEVENT/g)).toHaveLength(3);
  });
});

describe("exemption filings (Ö2) and date checks (Y2)", () => {
  const r = { CT: ruleCT, NY: ruleExemptYearly, VA: ruleExemptOnce };
  const s = {
    ...emptyState(), fiscalYearEndMonth: 12,
    registrations: {
      NY: { lastFiled: "2025-05-01", kind: "exemption" as const },
      VA: { lastFiled: "2024-03-01", kind: "exemption" as const },
      CT: { lastFiled: "2027-06-01" },
    },
  };
  const list = renewals(s, r, today);
  const by = (c: string) => list.find((x) => x.code === c)!;
  it("yearly exemption filings follow the state's deadline without late-fee estimates", () => {
    expect(by("NY")).toMatchObject({ kind: "exemption", due: "2026-05-15", bucket: "overdue", lateFeeUsd: null });
  });
  it("one-time exemption filings have no next date", () => {
    expect(by("VA")).toMatchObject({ kind: "exemption", due: null, bucket: "once" });
  });
  it("an invalid last filing date is reported and not scheduled", () => {
    expect(by("CT")).toMatchObject({ due: null, bucket: "missing", problem: expect.stringContaining("future") });
  });
  it("calendar events name the exemption filing", () => {
    const ev = icsEvents(list);
    expect(ev).toHaveLength(1);
    expect(ev[0].summary).toBe("Charity exemption filing due: New York");
    expect(ev[0].description).toContain("File the yearly exemption form");
  });
});

describe("exemption tracked but donations over the limit (Ö1, 2026-12-12)", () => {
  const r = { CT: ruleCT, NY: ruleExemptYearly, VA: ruleExemptOnce };
  const don = (state: string, dollars: number, date = "2026-10-01") => ({ date, cents: dollars * 100, state });
  const s = {
    ...emptyState(), fiscalYearEndMonth: 12,
    donations: [don("VA", 60_000), don("NY", 30_000), don("NY", 10_000, "2024-01-01")],
    registrations: {
      VA: { lastFiled: "2024-05-01", kind: "exemption" as const },
      NY: { lastFiled: "2026-04-01", kind: "exemption" as const },
    },
  };
  const list = renewals(s, r, today);
  const by = (c: string) => list.find((x) => x.code === c)!;
  it("one-time exemption over the limit is an action item due today, not 'done'", () => {
    expect(by("VA")).toMatchObject({ kind: "exemption", bucket: "register", due: today, overLimitCents: 60_000_00 });
  });
  it("yearly exemption over the limit (only last-12-month donations count) also needs registration", () => {
    expect(by("NY")).toMatchObject({ bucket: "register", due: today, overLimitCents: 30_000_00 });
  });
  it("action items sort first and are not charged a late fee", () => {
    expect(list.map((x) => x.code)).toEqual(["NY", "VA"]);
    expect(by("VA").lateFeeUsd).toBeNull();
  });
  it("over-limit flag works even without a filing date", () => {
    const l = renewals({ ...s, registrations: { VA: { lastFiled: "", kind: "exemption" } } }, r, today);
    expect(l[0]).toMatchObject({ bucket: "register", due: today });
  });
  it("below the limit the exemption stays as before", () => {
    const l = renewals({ ...s, donations: [don("VA", 100)] }, r, today);
    expect(l.find((x) => x.code === "VA")).toMatchObject({ bucket: "once", overLimitCents: null });
  });
  it("registrations are never flagged", () => {
    const l = renewals({ ...s, registrations: { VA: { lastFiled: "2026-05-01" } } }, r, today);
    expect(l[0].overLimitCents).toBeNull();
    expect(l[0].bucket).not.toBe("register");
  });
  it("calendar gets a 'registration needed' event dated today", () => {
    const ev = icsEvents(list).find((e) => e.uid.startsWith("VA"))!;
    expect(ev.summary).toBe("Charity registration needed: Virginia");
    expect(ev.date).toBe(today);
    expect(ev.description).toContain("$60,000");
    expect(ev.description).toContain("under $25,000");
  });
});

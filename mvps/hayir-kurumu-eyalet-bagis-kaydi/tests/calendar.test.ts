import { describe, expect, it } from "vitest";
import { icsEvents, lateFeeText, renewals } from "@/lib/calendar";
import { buildIcs } from "@/lib/ics";
import { emptyState } from "@/lib/storage";
import { ruleCT, ruleFye } from "./fixtures";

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

import { describe, expect, it } from "vitest";
import { addMonths } from "@/lib/dates";
import { bucket, fyeDeadline, lateFeeEstimate, monthsLate, nextDue } from "@/lib/schedule";
import { ruleCT, ruleFye, ruleUnknown } from "./fixtures";

const today = "2026-12-11";

describe("nextDue", () => {
  it("anniversary rules: last filing + 12 months", () => {
    expect(nextDue(ruleCT, { lastFiled: "2025-11-11" }, 0)).toEqual({ date: "2026-11-11", approximate: false });
    expect(nextDue(ruleCT, { lastFiled: "" }, 0)).toBeNull();
    expect(nextDue(ruleCT, undefined, 0)).toBeNull();
  });
  it("fiscal-year rules use the FYE deadline closest to the anniversary", () => {
    // FYE December, due 4 months later = Apr 30. Filed 2026-04-20 → next 2027-04-30.
    expect(nextDue(ruleFye, { lastFiled: "2026-04-20" }, 12)).toEqual({ date: "2027-04-30", approximate: false });
    // Filed late (2026-07-01) for the Apr 30 2026 deadline → next is still 2027-04-30.
    expect(nextDue(ruleFye, { lastFiled: "2026-07-01" }, 12)).toEqual({ date: "2027-04-30", approximate: false });
    // FYE June → Oct 31.
    expect(nextDue(ruleFye, { lastFiled: "2026-10-15" }, 6)).toEqual({ date: "2027-10-31", approximate: false });
  });
  it("computes FYE deadlines", () => {
    expect(fyeDeadline(2025, 12, 11, "end")).toBe("2026-11-30"); // CT: 11 months after FYE
    expect(fyeDeadline(2025, 12, 5, 15)).toBe("2026-05-15"); // NY: 15th day of 5th month
    expect(fyeDeadline(2026, 6, 11, 15)).toBe("2027-05-15"); // PA, FYE June
    expect(fyeDeadline(2026, 9, 5, 31)).toBe("2027-02-28");
  });
  it("unknown rules use the anniversary, flagged", () => {
    expect(nextDue(ruleUnknown, { lastFiled: "2026-04-20" }, 12)).toEqual({ date: "2027-04-20", approximate: true });
  });
  it("fiscal-year rules without FYE fall back to the anniversary, flagged", () => {
    expect(nextDue(ruleFye, { lastFiled: "2026-04-20" }, 0)).toEqual({ date: "2027-04-20", approximate: true });
  });
});

describe("bucket and late fees", () => {
  it("acceptance: CT filed 13 months ago is overdue with a $25/month estimate", () => {
    const due = nextDue(ruleCT, { lastFiled: addMonths(today, -13) }, 0)!.date;
    expect(due).toBe("2026-11-11");
    expect(bucket(due, today)).toBe("overdue");
    expect(monthsLate(due, today)).toBe(1);
    expect(lateFeeEstimate(ruleCT, due, today)).toBe(25);
    expect(lateFeeEstimate(ruleCT, due, "2026-12-12")).toBe(50);
    expect(lateFeeEstimate(ruleFye, due, today)).toBeNull();
  });
  it("acceptance: filed 10 months ago is due within 90 days", () => {
    const due = nextDue(ruleCT, { lastFiled: addMonths(today, -10) }, 0)!.date;
    expect(bucket(due, today)).toBe("soon");
  });
  it("buckets", () => {
    expect(bucket("2026-12-11", today)).toBe("soon");
    expect(bucket("2027-03-11", today)).toBe("soon"); // 90 days
    expect(bucket("2027-03-12", today)).toBe("later");
    expect(monthsLate("2026-12-11", today)).toBe(0);
  });
});

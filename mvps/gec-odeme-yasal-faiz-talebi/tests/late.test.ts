import { describe, it, expect } from "vitest";
import {
  addDays, daysBetween, compensationFor, rateInForce, referenceFor, calculate, BASE_RATES,
  type RateChange, type Invoice,
} from "../lib/late";

const FLAT: RateChange[] = [{ from: "2000-01-01", rate: 4 }];
const inv = (p: Partial<Invoice>): Invoice => ({
  id: "x", client: "Acme Ltd", number: "INV-1", amountPence: 150000,
  issueDate: "2026-09-01", dueDate: "2026-10-01", paidDate: null, ...p,
});

describe("dates", () => {
  it("counts calendar days and adds days across months/years", () => {
    expect(daysBetween("2026-10-01", "2026-11-30")).toBe(60);
    expect(addDays("2026-12-20", 30)).toBe("2027-01-19");
    expect(daysBetween("2026-12-16", "2026-12-16")).toBe(0);
  });
});

describe("compensationFor (s.5A)", () => {
  it("uses the £40 / £70 / £100 bands", () => {
    expect(compensationFor(50000)).toBe(4000);
    expect(compensationFor(99999)).toBe(4000);
    expect(compensationFor(100000)).toBe(7000);
    expect(compensationFor(150000)).toBe(7000);
    expect(compensationFor(999999)).toBe(7000);
    expect(compensationFor(1000000)).toBe(10000);
    expect(compensationFor(1200000)).toBe(10000);
  });
});

describe("rate table", () => {
  it("returns the rate in force on a date (change effective that day)", () => {
    expect(rateInForce("2025-12-17", BASE_RATES)).toBe(4);
    expect(rateInForce("2025-12-18", BASE_RATES)).toBe(3.75);
    expect(rateInForce("2026-06-30", BASE_RATES)).toBe(3.75);
    expect(rateInForce("2026-11-05", BASE_RATES)).toBe(4);
  });
  it("picks 31 Dec for interest starting Jan–Jun and 30 Jun for Jul–Dec", () => {
    expect(referenceFor("2026-03-10", BASE_RATES)).toEqual({ referenceDate: "2025-12-31", baseRate: 3.75 });
    expect(referenceFor("2026-07-01", BASE_RATES)).toEqual({ referenceDate: "2026-06-30", baseRate: 3.75 });
    expect(referenceFor("2025-06-30", BASE_RATES)).toEqual({ referenceDate: "2024-12-31", baseRate: 4.75 });
    expect(referenceFor("2027-01-01", BASE_RATES)).toEqual({ referenceDate: "2026-12-31", baseRate: 4 });
  });
});

describe("calculate", () => {
  it("£1,500 60 days late at a flat 4% base → 12% simple daily interest, £70", () => {
    const c = calculate(inv({}), "2026-11-30", FLAT);
    expect(c.daysLate).toBe(60);
    expect(c.annualRate).toBe(12);
    // 1500 * 0.12 * 60 / 365 = 29.589... → £29.59
    expect(c.interestPence).toBe(2959);
    expect(c.compensationPence).toBe(7000);
    expect(c.totalClaimPence).toBe(2959 + 7000);
    expect(c.totalDuePence).toBe(150000 + 2959 + 7000);
    expect(c.status).toBe("overdue");
  });

  it("not yet due → no interest, no compensation", () => {
    const c = calculate(inv({ dueDate: "2026-12-20" }), "2026-12-16", FLAT);
    expect(c.daysLate).toBe(0);
    expect(c.interestPence).toBe(0);
    expect(c.compensationPence).toBe(0);
    expect(c.status).toBe("not-due");
  });

  it("due today is not late yet", () => {
    const c = calculate(inv({ dueDate: "2026-12-16" }), "2026-12-16", FLAT);
    expect(c.daysLate).toBe(0);
    expect(c.status).toBe("not-due");
  });

  it("paid invoice freezes interest at the payment date", () => {
    const paid = inv({ paidDate: "2026-10-31" });
    const a = calculate(paid, "2026-11-30", FLAT);
    const b = calculate(paid, "2026-12-01", FLAT);
    expect(a.daysLate).toBe(30);
    expect(a.interestPence).toBe(b.interestPence);
    expect(a.status).toBe("paid-late");
  });

  it("paid on time → no claim", () => {
    const c = calculate(inv({ paidDate: "2026-09-25" }), "2026-12-16", FLAT);
    expect(c.status).toBe("paid-on-time");
    expect(c.interestPence).toBe(0);
    expect(c.compensationPence).toBe(0);
  });

  it("rate is fixed by the reference date even when Bank Rate changes during the delay", () => {
    // due 2025-12-01 → interest starts 2025-12-02 (Jul–Dec) → 30 Jun 2025 rate (4.25%)
    // Bank Rate moved to 3.75% on 18 Dec 2025, but statutory rate stays 12.25% for the whole debt.
    const c = calculate(inv({ amountPence: 1000000, dueDate: "2025-12-01" }), "2026-01-30", BASE_RATES);
    expect(c.referenceDate).toBe("2025-06-30");
    expect(c.baseRate).toBe(4.25);
    expect(c.annualRate).toBe(12.25);
    expect(c.daysLate).toBe(60);
    // 10000 * 0.1225 * 60/365 = 201.369... → £201.37
    expect(c.interestPence).toBe(20137);
  });

  it("daily interest is reported", () => {
    const c = calculate(inv({}), "2026-11-30", FLAT);
    // 1500 * 0.12 / 365 = 0.4931...
    expect(c.dailyInterestPence).toBeCloseTo(49.315, 2);
  });
});

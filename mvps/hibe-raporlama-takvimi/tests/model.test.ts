import { describe, expect, it } from "vitest";
import {
  budgetSummary,
  daysBetween,
  formatMoney,
  parseAmount,
  reportFlag,
  upcomingReports,
  validateGrantInput,
  type Grant,
  type Report,
} from "../lib/model";

const rep = (over: Partial<Report> = {}): Report => ({
  id: "r1",
  kind: "narrative",
  title: "",
  dueDate: "2026-12-07",
  status: "pending",
  ...over,
});

const grant = (over: Partial<Grant> = {}): Grant => ({
  id: "g1",
  funder: "River Fund",
  name: "",
  amountCents: 5_000_000,
  startDate: "2026-01-01",
  endDate: "2026-12-31",
  reports: [],
  budget: [],
  expenses: [],
  ...over,
});

describe("parseAmount", () => {
  it("parses dollars into integer cents", () => {
    expect(parseAmount("1,000.50")).toEqual({ cents: 100050, error: null, empty: false });
    expect(parseAmount("$250")).toEqual({ cents: 25000, error: null, empty: false });
    expect(parseAmount("0.1").cents).toBe(10);
  });
  it("reports empty without error", () => {
    expect(parseAmount("  ")).toEqual({ cents: 0, error: null, empty: true });
  });
  it("rejects bad input instead of rounding", () => {
    expect(parseAmount("abc").error).toMatch(/number/i);
    expect(parseAmount("-5").error).toMatch(/negative/i);
    expect(parseAmount("1.005").error).toMatch(/2 decimal/i);
    expect(parseAmount("1e20").error).toMatch(/too large/i);
  });
});

describe("formatMoney", () => {
  it("formats cents as US dollars", () => {
    expect(formatMoney(100050)).toBe("$1,000.50");
    expect(formatMoney(-2500)).toBe("-$25.00");
  });
});

describe("daysBetween", () => {
  it("counts calendar days across DST", () => {
    expect(daysBetween("2026-11-30", "2026-12-07")).toBe(7);
    expect(daysBetween("2026-03-07", "2026-03-09")).toBe(2);
    expect(daysBetween("2026-11-30", "2026-11-29")).toBe(-1);
  });
});

describe("reportFlag", () => {
  const today = "2026-11-30";
  it("marks pending reports due within 14 days (inclusive) as soon", () => {
    expect(reportFlag(rep({ dueDate: "2026-12-07" }), today)).toBe("soon");
    expect(reportFlag(rep({ dueDate: "2026-11-30" }), today)).toBe("soon");
    expect(reportFlag(rep({ dueDate: "2026-12-14" }), today)).toBe("soon");
    expect(reportFlag(rep({ dueDate: "2026-12-15" }), today)).toBeNull();
  });
  it("marks pending past-due reports as overdue", () => {
    expect(reportFlag(rep({ dueDate: "2026-11-29" }), today)).toBe("overdue");
  });
  it("never flags submitted reports", () => {
    expect(reportFlag(rep({ dueDate: "2026-11-01", status: "submitted" }), today)).toBeNull();
    expect(reportFlag(rep({ dueDate: "2026-12-01", status: "submitted" }), today)).toBeNull();
  });
});

describe("upcomingReports", () => {
  it("merges reports of all grants sorted by due date", () => {
    const a = grant({ id: "a", funder: "Alpha", reports: [rep({ id: "a1", dueDate: "2027-01-10" }), rep({ id: "a2", dueDate: "2026-12-05" })] });
    const b = grant({ id: "b", funder: "Beta", reports: [rep({ id: "b1", dueDate: "2026-12-20", kind: "financial" })] });
    const rows = upcomingReports([a, b], "2026-11-30");
    expect(rows.map((r) => r.report.id)).toEqual(["a2", "b1", "a1"]);
    expect(rows[1].grant.funder).toBe("Beta");
    expect(rows[0].flag).toBe("soon");
    expect(rows[0].daysLeft).toBe(5);
    expect(rows[2].flag).toBeNull();
  });
  it("breaks ties by funder name", () => {
    const a = grant({ id: "a", funder: "Zeta", reports: [rep({ id: "z" })] });
    const b = grant({ id: "b", funder: "Alpha", reports: [rep({ id: "y" })] });
    expect(upcomingReports([a, b], "2026-11-30").map((r) => r.report.id)).toEqual(["y", "z"]);
  });
});

describe("budgetSummary", () => {
  it("computes spent, remaining and percent per line", () => {
    const g = grant({
      budget: [
        { id: "l1", name: "Staff", plannedCents: 100_000 },
        { id: "l2", name: "Supplies", plannedCents: 0 },
      ],
      expenses: [
        { id: "e1", lineId: "l1", date: "2026-02-01", amountCents: 25_000, note: "" },
        { id: "e2", lineId: "l1", date: "2026-03-01", amountCents: 15_000, note: "" },
        { id: "e3", lineId: "l2", date: "2026-03-01", amountCents: 500, note: "" },
      ],
    });
    const s = budgetSummary(g);
    expect(s.lines[0]).toMatchObject({ spentCents: 40_000, remainingCents: 60_000, percent: 40 });
    expect(s.lines[1]).toMatchObject({ spentCents: 500, remainingCents: -500, percent: null });
    expect(s.total).toMatchObject({ plannedCents: 100_000, spentCents: 40_500, remainingCents: 59_500 });
    expect(s.total.percent).toBeCloseTo(40.5);
  });
  it("shows over-budget lines above 100%", () => {
    const g = grant({
      budget: [{ id: "l1", name: "Travel", plannedCents: 1000 }],
      expenses: [{ id: "e1", lineId: "l1", date: "2026-02-01", amountCents: 1500, note: "" }],
    });
    expect(budgetSummary(g).lines[0]).toMatchObject({ remainingCents: -500, percent: 150 });
  });
});

describe("validateGrantInput", () => {
  it("requires a funder, a valid amount and ordered dates", () => {
    expect(validateGrantInput({ funder: " ", amount: "x", startDate: "2026-05-01", endDate: "2026-01-01" })).toEqual({
      funder: expect.any(String),
      amount: expect.any(String),
      endDate: expect.stringMatching(/after/i),
    });
    expect(validateGrantInput({ funder: "River", amount: "50,000", startDate: "2026-01-01", endDate: "2026-12-31" })).toEqual({});
  });
  it("requires both dates", () => {
    const e = validateGrantInput({ funder: "River", amount: "1", startDate: "", endDate: "" });
    expect(Object.keys(e).sort()).toEqual(["endDate", "startDate"]);
  });
});

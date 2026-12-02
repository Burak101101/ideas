import { describe, expect, it } from "vitest";
import {
  applySplit,
  candidateJobs,
  companyStats,
  comboSuggestions,
  emptyLedger,
  importPayments,
  jobPaidCents,
  jobStatus,
  overdueByCompany,
  paymentUnassignedCents,
  removeJob,
  removePayment,
  type Job,
  type Ledger,
  type Payment,
} from "@/lib/ledger";

const job = (id: string, date: string, company: string, fee: number, orderNo = ""): Job => ({ id, date, company, orderNo, feeCents: fee * 100 });
const pay = (id: string, date: string, amount: number, description = "deposit"): Payment => ({ id, date, description, amountCents: amount * 100 });
const L = (jobs: Job[], payments: Payment[] = []): Ledger => ({ ...emptyLedger(), jobs, payments });

describe("status", () => {
  it("unpaid → partial → paid", () => {
    let l = L([job("j1", "2026-11-01", "Acme", 200)], [pay("p1", "2026-11-10", 120), pay("p2", "2026-11-12", 80)]);
    expect(jobStatus(l, "j1")).toBe("unpaid");
    l = applySplit(l, "p1", { j1: 12000 }).ledger;
    expect(jobStatus(l, "j1")).toBe("partial");
    expect(jobPaidCents(l, "j1")).toBe(12000);
    l = applySplit(l, "p2", { j1: 8000 }).ledger;
    expect(jobStatus(l, "j1")).toBe("paid");
  });
});

describe("applySplit", () => {
  it("splits one payment across two jobs and tracks unassigned", () => {
    const base = L([job("a", "2026-11-01", "Acme", 150), job("b", "2026-11-02", "Acme", 100)], [pay("p", "2026-11-10", 250)]);
    const r = applySplit(base, "p", { a: 15000, b: 10000 });
    expect(r.error).toBeNull();
    expect(jobStatus(r.ledger, "a")).toBe("paid");
    expect(jobStatus(r.ledger, "b")).toBe("paid");
    expect(paymentUnassignedCents(r.ledger, "p")).toBe(0);
    const half = applySplit(base, "p", { a: 15000 });
    expect(paymentUnassignedCents(half.ledger, "p")).toBe(10000);
  });
  it("refuses over-assigning a payment or a job, and ignores zeros", () => {
    const base = L([job("a", "2026-11-01", "Acme", 150)], [pay("p", "2026-11-10", 100), pay("q", "2026-11-10", 500)]);
    expect(applySplit(base, "p", { a: 15000 }).error).toMatch(/more than/);
    expect(applySplit(base, "q", { a: 20000 }).error).toMatch(/still owed/);
    expect(applySplit(base, "q", { a: 0 }).error).toMatch(/Enter/);
    const ok = applySplit(base, "q", { a: 15000 });
    expect(ok.ledger.allocations).toHaveLength(1);
  });
  it("merges repeated assignment to the same job", () => {
    const base = L([job("a", "2026-11-01", "Acme", 150)], [pay("p", "2026-11-10", 150)]);
    const l = applySplit(applySplit(base, "p", { a: 5000 }).ledger, "p", { a: 10000 }).ledger;
    expect(l.allocations).toHaveLength(1);
    expect(l.allocations[0].amountCents).toBe(15000);
  });
});

describe("candidateJobs", () => {
  const jobs = [
    job("a", "2026-11-01", "Acme Title", 150),
    job("b", "2026-11-01", "Beta Escrow", 200),
    job("c", "2026-11-20", "Acme Title", 150), // after payment
    job("d", "2026-10-01", "Coastal", 150),
  ];
  it("lists open jobs owing exactly the unassigned amount, dated on/before the payment", () => {
    const l = L(jobs, [pay("p", "2026-11-10", 150, "ACH ACME TITLE PAYMT")]);
    const ids = candidateJobs(l, "p").map((j) => j.id);
    expect(ids).toEqual(["a", "d"]); // name match first, then oldest
    expect(ids).not.toContain("b");
    expect(ids).not.toContain("c");
  });
  it("does not suggest paid jobs, and uses the job's remaining balance", () => {
    let l = L([job("a", "2026-11-01", "Acme", 200)], [pay("p0", "2026-11-05", 50), pay("p", "2026-11-10", 150)]);
    l = applySplit(l, "p0", { a: 5000 }).ledger;
    expect(candidateJobs(l, "p").map((j) => j.id)).toEqual(["a"]);
  });
});

describe("comboSuggestions", () => {
  it("finds 2–3 open jobs whose balances add up, preferring one company", () => {
    const l = L(
      [job("a", "2026-11-01", "Acme", 150), job("b", "2026-11-02", "Acme", 100), job("c", "2026-11-03", "Other", 100), job("d", "2026-11-03", "Other", 75)],
      [pay("p", "2026-11-10", 250, "acme batch")],
    );
    const s = comboSuggestions(l, "p");
    expect(s[0].map((j) => j.id)).toEqual(["a", "b"]);
    expect(s.every((c) => c.reduce((t, j) => t + j.feeCents, 0) === 25000)).toBe(true);
  });
});

describe("overdue + stats", () => {
  it("groups unpaid jobs older than X days by company", () => {
    const l = L([
      job("old", "2026-10-16", "Acme", 150), // 45 days before 2026-11-30
      job("new", "2026-11-20", "Acme", 150), // 10 days
      job("old2", "2026-09-01", "Beta", 90),
    ]);
    const g = overdueByCompany(l, "2026-11-30", 30);
    expect(g.map((x) => x.company)).toEqual(["Beta", "Acme"]);
    expect(g[1].jobs.map((j) => j.job.id)).toEqual(["old"]);
    expect(g[1].jobs[0].daysOld).toBe(45);
    expect(g[1].owedCents).toBe(15000);
  });
  it("company names match case/space-insensitively", () => {
    const l = L([job("a", "2026-09-01", "Acme  Title", 10), job("b", "2026-09-02", "acme title", 10)]);
    expect(overdueByCompany(l, "2026-11-30", 30)).toHaveLength(1);
  });
  it("average days to pay uses the payment that completed each job", () => {
    let l = L(
      [job("a", "2026-10-01", "Acme", 100), job("b", "2026-10-05", "Acme", 100), job("c", "2026-10-05", "Beta", 100)],
      [pay("p1", "2026-10-21", 100), pay("p2", "2026-10-25", 100), pay("p3", "2026-10-06", 50)],
    );
    l = applySplit(l, "p1", { a: 10000 }).ledger;
    l = applySplit(l, "p2", { b: 10000 }).ledger;
    l = applySplit(l, "p3", { c: 5000 }).ledger; // partial — not counted
    const s = companyStats(l);
    const acme = s.find((x) => x.company === "Acme")!;
    expect(acme.avgDaysToPay).toBe(20);
    expect(acme.paidJobs).toBe(2);
    expect(s.find((x) => x.company === "Beta")!.avgDaysToPay).toBeNull();
  });
});

describe("import + removal", () => {
  it("skips rows already in the ledger but keeps identical rows that are new in the file", () => {
    const l = L([], [pay("p", "2026-11-10", 150, "ACH ACME")]);
    const r = importPayments(l, [
      { date: "2026-11-10", description: "ACH ACME", amountCents: 15000 },
      { date: "2026-11-11", description: "X", amountCents: 100 },
      { date: "2026-11-11", description: "X", amountCents: 100 },
    ]);
    expect(r.added).toBe(2);
    expect(r.duplicates).toBe(1);
    expect(r.ledger.payments).toHaveLength(3);
  });
  it("two identical same-day deposits in one file are both kept", () => {
    const row = { date: "2026-11-29", description: "DEP SAME", amountCents: 7500 };
    const r = importPayments(L([], []), [row, { ...row }]);
    expect(r.added).toBe(2);
    expect(r.duplicates).toBe(0);
  });
  it("overlapping statements only add the extra copies (counts, not just keys)", () => {
    const row = { date: "2026-11-29", description: "DEP SAME", amountCents: 7500 };
    const once = importPayments(L([], []), [row, { ...row }]).ledger;
    const again = importPayments(once, [row, { ...row }, { ...row }]);
    expect(again.added).toBe(1);
    expect(again.duplicates).toBe(2);
    expect(again.ledger.payments).toHaveLength(3);
    const same = importPayments(once, [row, { ...row }]);
    expect(same.added).toBe(0);
    expect(same.duplicates).toBe(2);
  });
  it("removing a job or payment drops its allocations", () => {
    let l = L([job("a", "2026-11-01", "Acme", 150)], [pay("p", "2026-11-10", 150)]);
    l = applySplit(l, "p", { a: 15000 }).ledger;
    expect(removeJob(l, "a").allocations).toHaveLength(0);
    const r = removePayment(l, "p");
    expect(r.allocations).toHaveLength(0);
    expect(jobStatus(r, "a")).toBe("unpaid");
  });
});

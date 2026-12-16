import { describe, it, expect } from "vitest";
import { buildLetter, TIERS } from "../lib/letters";
import { calculate, type Invoice, type RateChange } from "../lib/late";

const FLAT: RateChange[] = [{ from: "2000-01-01", rate: 4 }];
const invoice: Invoice = {
  id: "a", client: "Acme Ltd", number: "INV-1", amountPence: 150000,
  issueDate: "2026-09-01", dueDate: "2026-10-01", paidDate: null,
};

describe("buildLetter", () => {
  const calc = calculate(invoice, "2026-11-30", FLAT);
  it("has three tiers", () => {
    expect(TIERS.map((t) => t.id)).toEqual(["friendly", "formal", "final"]);
  });
  it("formal letter contains invoice no, amount, days, interest, compensation, total and legal basis", () => {
    const t = buildLetter("formal", invoice, calc, { senderName: "Jo Smith", asOf: "2026-11-30" });
    for (const s of ["INV-1", "£1,500.00", "60 days", "£29.59", "£70.00", "£1,599.59", "Late Payment of Commercial Debts (Interest) Act 1998", "12.00%", "Jo Smith"]) {
      expect(t).toContain(s);
    }
  });
  it("tiers differ in tone and final includes a deadline", () => {
    const f = buildLetter("friendly", invoice, calc, { senderName: "", asOf: "2026-11-30" });
    const fin = buildLetter("final", invoice, calc, { senderName: "", asOf: "2026-11-30", replyDays: 7 });
    expect(f).not.toEqual(fin);
    expect(fin).toContain("7 December 2026");
    expect(f).toContain("INV-1");
  });
  it("paid-late invoice letter claims only interest + compensation", () => {
    const paid = { ...invoice, paidDate: "2026-10-31" };
    const c = calculate(paid, "2026-11-30", FLAT);
    const t = buildLetter("formal", paid, c, { senderName: "", asOf: "2026-11-30" });
    expect(t).toContain("31 October 2026");
    expect(t).toContain(`£${((c.interestPence + c.compensationPence) / 100).toFixed(2)}`);
  });
});

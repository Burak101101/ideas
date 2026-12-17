import { describe, it, expect } from "vitest";
import { buildLetter, TIERS } from "../lib/letters";
import { calculate, type Invoice, type RateChange } from "../lib/late";
import { EMPTY_SENDER, type Sender } from "../lib/sender";

const FLAT: RateChange[] = [{ from: "2000-01-01", rate: 4 }];
const invoice: Invoice = {
  id: "a", client: "Acme Ltd", number: "INV-1", amountPence: 150000,
  issueDate: "2026-09-01", dueDate: "2026-10-01", paidDate: null,
};
const jo: Sender = { ...EMPTY_SENDER, name: "Jo Smith" };
const firm: Sender = {
  name: "Jo Smith", business: "Smith Studio Ltd", contact: "1 High Street, Leeds LS1 1AA\njo@example.com",
  payment: "Sort code 00-00-00, account 12345678",
};

describe("buildLetter", () => {
  const calc = calculate(invoice, "2026-11-30", FLAT);
  it("has three tiers", () => {
    expect(TIERS.map((t) => t.id)).toEqual(["friendly", "formal", "final"]);
  });
  it("formal letter contains invoice no, amount, days, interest, compensation, total and legal basis", () => {
    const t = buildLetter("formal", invoice, calc, { sender: jo, asOf: "2026-11-30" });
    for (const s of ["INV-1", "£1,500.00", "60 days", "£29.59", "£70.00", "£1,599.59", "Late Payment of Commercial Debts (Interest) Act 1998", "12.00%", "Jo Smith"]) {
      expect(t).toContain(s);
    }
  });
  it("every tier is dated with the as-of date (Ö1)", () => {
    for (const tier of ["friendly", "formal", "final"] as const) {
      const t = buildLetter(tier, invoice, calc, { sender: jo, asOf: "2026-11-30" });
      expect(t).toMatch(/^30 November 2026\n/);
    }
  });
  it("formal claim states a concrete pay-by date 14 days after the letter (Ö1)", () => {
    const t = buildLetter("formal", invoice, calc, { sender: jo, asOf: "2026-11-30" });
    expect(t).toContain("by 14 December 2026");
    expect(t).not.toContain("within 14 days of this letter");
  });
  it("includes sender business, contact block and payment details (Ö1)", () => {
    const t = buildLetter("formal", invoice, calc, { sender: firm, asOf: "2026-11-30" });
    expect(t.startsWith("Smith Studio Ltd\n1 High Street, Leeds LS1 1AA\njo@example.com\n\n30 November 2026")).toBe(true);
    expect(t).toContain("Payment details: Sort code 00-00-00, account 12345678");
    expect(t.trimEnd().endsWith("Jo Smith\nSmith Studio Ltd")).toBe(true);
  });
  it("sole trader letters use 'I', business letters use 'we' (Y4)", () => {
    const solo = buildLetter("formal", invoice, calc, { sender: jo, asOf: "2026-11-30" });
    expect(solo).toContain("I am entitled");
    expect(solo).not.toMatch(/\bwe\b|\bus\b|\bOur\b/);
    const biz = buildLetter("formal", invoice, calc, { sender: firm, asOf: "2026-11-30" });
    expect(biz).toContain("we are entitled");
    const finSolo = buildLetter("final", invoice, calc, { sender: jo, asOf: "2026-11-30" });
    expect(finSolo).not.toMatch(/\bwe\b|\bus\b/);
  });
  it("final notice mentions previous reminders only when they were sent (Y3)", () => {
    const without = buildLetter("final", invoice, calc, { sender: jo, asOf: "2026-11-30", replyDays: 7 });
    expect(without).not.toContain("Despite previous reminders");
    const withR = buildLetter("final", invoice, calc, { sender: jo, asOf: "2026-11-30", replyDays: 7, priorReminders: true });
    expect(withR).toContain("Despite previous reminders");
  });
  it("tiers differ in tone and final includes a deadline", () => {
    const f = buildLetter("friendly", invoice, calc, { sender: EMPTY_SENDER, asOf: "2026-11-30" });
    const fin = buildLetter("final", invoice, calc, { sender: EMPTY_SENDER, asOf: "2026-11-30", replyDays: 7 });
    expect(f).not.toEqual(fin);
    expect(fin).toContain("7 December 2026");
    expect(f).toContain("INV-1");
  });
  it("paid-late invoice letter claims only interest + compensation", () => {
    const paid = { ...invoice, paidDate: "2026-10-31" };
    const c = calculate(paid, "2026-11-30", FLAT);
    const t = buildLetter("formal", paid, c, { sender: EMPTY_SENDER, asOf: "2026-11-30" });
    expect(t).toContain("31 October 2026");
    expect(t).toContain(`£${((c.interestPence + c.compensationPence) / 100).toFixed(2)}`);
  });
});

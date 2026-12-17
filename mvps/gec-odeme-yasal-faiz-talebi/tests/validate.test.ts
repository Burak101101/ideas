import { describe, it, expect } from "vitest";
import { validateDraft, paidDateError, termsOf, LIMITS } from "../lib/validate";
import type { Invoice } from "../lib/late";

const inv: Invoice = {
  id: "a", client: "Acme Ltd", number: "INV-1", amountPence: 150000,
  issueDate: "2026-09-01", dueDate: "2026-10-01", paidDate: null,
};
const draft = { client: "Beta Co", number: "B-1", amount: "500", issueDate: "2026-11-01", terms: "14" };

describe("paidDateError (Y1)", () => {
  it("accepts a date between invoice date and as-of", () => {
    expect(paidDateError(inv, "2026-10-15", "2026-12-17")).toBeNull();
    expect(paidDateError(inv, "2026-09-01", "2026-12-17")).toBeNull();
    expect(paidDateError(inv, "2026-12-17", "2026-12-17")).toBeNull();
  });
  it("rejects a date before the invoice date", () => {
    expect(paidDateError(inv, "2020-01-01", "2026-12-17")).toMatch(/before the invoice date/);
  });
  it("rejects a date after the as-of date and invalid dates", () => {
    expect(paidDateError(inv, "2026-12-18", "2026-12-17")).toMatch(/after/);
    expect(paidDateError(inv, "", "2026-12-17")).toMatch(/valid/);
  });
});

describe("validateDraft", () => {
  it("builds invoice fields from a good draft", () => {
    const r = validateDraft(draft, [inv], null);
    expect(r.errors).toEqual([]);
    expect(r.value).toEqual({ client: "Beta Co", number: "B-1", amountPence: 50000, issueDate: "2026-11-01", dueDate: "2026-11-15" });
  });
  it("flags duplicates but not the invoice being edited (Y6)", () => {
    const dup = { ...draft, client: "acme ltd", number: "inv-1" };
    expect(validateDraft(dup, [inv], null).errors.join()).toMatch(/already in the ledger/);
    expect(validateDraft(dup, [inv], "a").errors).toEqual([]);
  });
  it("limits field length (Y2)", () => {
    const long = { ...draft, client: "x".repeat(LIMITS.client + 1), number: "n".repeat(LIMITS.number + 1) };
    const errs = validateDraft(long, [], null).errors.join(" ");
    expect(errs).toMatch(/Client name/);
    expect(errs).toMatch(/Invoice number/);
  });
  it("rejects a paid date that no longer fits after editing the invoice date", () => {
    const paid = { ...inv, paidDate: "2026-10-10" };
    const r = validateDraft({ ...draft, client: "Acme Ltd", number: "INV-1", issueDate: "2026-10-20" }, [paid], "a");
    expect(r.errors.join()).toMatch(/payment date/i);
  });
  it("termsOf recovers terms from an invoice", () => {
    expect(termsOf(inv)).toBe(30);
  });
});

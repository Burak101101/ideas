import { describe, expect, it } from "vitest";
import { disputeRows, disputeText, reconcile, summarize, totalOverpaid, type InvoiceLine, type PmsLine } from "@/lib/reconcile";
import { parseCsv } from "@/lib/csv";
import { applyMapping, guessMapping } from "@/lib/mapping";
import { toInvoiceLine, toPmsLine } from "@/lib/reconcile";
import { SAMPLE_INVOICE, SAMPLE_PMS } from "@/lib/sample";

const inv = (id: string, amount: number, commission: number, nights: number | null = 2): InvoiceLine => ({ id, amount, commission, nights });
const pms = (id: string, amount: number, status: PmsLine["status"] = "active", nights: number | null = 2, fee: number | null = null): PmsLine => ({ id, amount, status, nights, fee });

describe("reconcile", () => {
  it("marks matching lines as matched", () => {
    const [r] = reconcile([inv("A1", 100, 15)], [pms("A1", 100)], 15);
    expect(r).toMatchObject({ category: "matched", reasons: [], expected: 15, charged: 15, overpaid: 0 });
  });
  it("matches ids ignoring case, spaces and a leading #", () => {
    expect(reconcile([inv("#a 1", 100, 15)], [pms("A1", 100)], null)[0].category).toBe("matched");
  });
  it("flags commission on a cancelled booking with expected 0", () => {
    const [r] = reconcile([inv("A1", 100, 15)], [pms("A1", 100, "cancelled")], 15);
    expect(r).toMatchObject({ category: "suspect", reasons: ["cancelled"], expected: 0, overpaid: 15 });
  });
  it("flags a no-show and allows commission on the collected fee", () => {
    const [r] = reconcile([inv("A1", 300, 45)], [pms("A1", 300, "noshow", 3, 100)], null);
    expect(r).toMatchObject({ category: "suspect", reasons: ["noshow"], expected: 15, overpaid: 30 });
  });
  it("does not flag a cancelled booking with zero commission", () => {
    expect(reconcile([inv("A1", 100, 0)], [pms("A1", 100, "cancelled")], 15)[0].category).toBe("matched");
  });
  it("flags a shorter stay (PMS 2 nights, invoice 3)", () => {
    const [r] = reconcile([inv("A1", 300, 45, 3)], [pms("A1", 200, "active", 2)], 15);
    expect(r.reasons).toEqual(["stay", "base"]);
    expect(r).toMatchObject({ category: "suspect", expected: 30, overpaid: 15 });
  });
  it("flags a stay mismatch even when amounts agree", () => {
    const [r] = reconcile([inv("A1", 200, 30, 3)], [pms("A1", 200, "active", 2)], 15);
    expect(r).toMatchObject({ category: "suspect", reasons: ["stay"], overpaid: 0 });
  });
  it("flags a rate above the contract rate (15% vs 18%)", () => {
    const [r] = reconcile([inv("A1", 200, 36)], [pms("A1", 200)], 15);
    expect(r).toMatchObject({ category: "suspect", reasons: ["rate"], expected: 30, charged: 36, overpaid: 6 });
  });
  it("does not flag rate without a contract rate", () => {
    expect(reconcile([inv("A1", 200, 36)], [pms("A1", 200)], null)[0].category).toBe("matched");
  });
  it("flags a base amount higher than PMS revenue", () => {
    const [r] = reconcile([inv("A1", 220, 33)], [pms("A1", 180)], null);
    expect(r).toMatchObject({ category: "suspect", reasons: ["base"], expected: 27, overpaid: 6 });
  });
  it("lists invoice-only and PMS-only reservations", () => {
    const rows = reconcile([inv("A1", 100, 15)], [pms("B1", 100)], 15);
    expect(rows.map((r) => [r.id, r.category])).toEqual([["A1", "notInPms"], ["B1", "notOnInvoice"]]);
    expect(rows.every((r) => r.overpaid === 0)).toBe(true);
  });
  it("flags a reservation charged twice", () => {
    const rows = reconcile([inv("A1", 100, 15), inv("A1", 100, 15)], [pms("A1", 100)], 15);
    expect(rows.map((r) => r.category)).toEqual(["matched", "suspect"]);
    expect(rows[1]).toMatchObject({ reasons: ["duplicate"], expected: 0, overpaid: 15 });
  });
});

describe("sample data", () => {
  const load = () => {
    const i = parseCsv(SAMPLE_INVOICE), p = parseCsv(SAMPLE_PMS);
    return reconcile(
      applyMapping(i.headers, i.rows, guessMapping("invoice", i.headers)).map(toInvoiceLine),
      applyMapping(p.headers, p.rows, guessMapping("pms", p.headers)).map(toPmsLine),
      15,
    );
  };
  it("produces every category", () => {
    expect(summarize(load())).toEqual({ matched: 5, suspect: 5, notInPms: 1, notOnInvoice: 1 });
  });
  it("explains each suspect line", () => {
    const s = load().filter((r) => r.category === "suspect").map((r) => [r.id, r.reasons.join("+"), r.overpaid]);
    expect(s).toEqual([["BK-1003", "cancelled", 31.5], ["BK-1004", "stay+base", 16.5], ["BK-1005", "rate", 6], ["BK-1006", "noshow", 36], ["BK-1008", "base", 6]]);
  });
});

describe("dispute output", () => {
  const rows = reconcile([inv("A1", 100, 15), inv("A2", 200, 36)], [pms("A1", 100, "cancelled"), pms("A2", 200)], 15);
  it("totals (charged − expected) of the selected rows", () => {
    expect(totalOverpaid(rows)).toBe(21);
  });
  it("exports exactly four columns", () => {
    expect(disputeRows(rows)).toEqual([
      ["Reservation number", "Reason", "Expected commission", "Charged commission"],
      ["A1", "cancelled", "0.00", "15.00"],
      ["A2", "rate mismatch", "30.00", "36.00"],
    ]);
  });
  it("writes a copyable message", () => {
    const t = disputeText(rows, "EUR");
    expect(t).toContain("Reservation A1: cancelled. Charged EUR 15.00, expected EUR 0.00");
    expect(t).toContain("Total requested: EUR 21.00");
  });
});

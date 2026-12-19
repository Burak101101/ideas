import { describe, expect, it } from "vitest";
import { alertFor, deadline, isSettled, removeItem, summarize, totals } from "../lib/claim";
import { base, item, pay, rec } from "./helpers";

describe("deadline", () => {
  it("180 days from the last ACV payment (acceptance 1)", () => {
    const c = base({ payments: [pay("p1", "2026-08-15", 15000, [])] });
    expect(deadline(c)).toBe("2027-02-11");
  });
  it("is unknown until an ACV payment arrives", () => expect(deadline(base())).toBeNull());
  it("ignores depreciation-recovery payments for the clock", () => {
    const c = base({ payments: [pay("p1", "2026-08-15", 1, []), pay("p2", "2026-10-01", 1, [], "depreciation")] });
    expect(deadline(c)).toBe("2027-02-11");
  });
  it("uses the latest ACV payment", () => {
    const c = base({ payments: [pay("p2", "2026-09-01", 1, []), pay("p1", "2026-08-15", 1, [])] });
    expect(deadline(c)).toBe("2027-02-28");
  });
  it("1 year from loss and custom days", () => {
    expect(deadline(base({ windowKind: "365", windowStart: "loss" }))).toBe("2027-07-01");
    expect(deadline(base({ windowKind: "custom", customDays: 30, windowStart: "loss" }))).toBe("2026-07-31");
  });
});

describe("item math", () => {
  const roof = item("Roof", 20000, 5000);
  it("paid and holdback (acceptance 2)", () => {
    const c = base({ items: [roof], payments: [pay("p", "2026-08-15", 15000, ["Roof"])] });
    const [s] = summarize(c);
    expect(s.paidCents).toBe(1_500_000);
    expect(s.pendingDepCents).toBe(500_000);
    const t = totals(c);
    expect(t.paidCents).toBe(1_500_000);
    expect(t.pendingDepCents).toBe(500_000);
  });
  it("recoverable = min(spent - paid, holdback), missing receipt flag (acceptance 3)", () => {
    const fence = item("Fence", 4000, 1000);
    const c = base({ items: [roof, fence], payments: [pay("p", "2026-08-15", 15000, ["Roof"])], receipts: [rec("r", 18000, ["Roof"])] });
    let [r, f] = summarize(c);
    expect(r.recoverableCents).toBe(300_000);
    expect(r.missingReceipt).toBe(false);
    expect(f.missingReceipt).toBe(true);
    [r] = summarize({ ...c, receipts: [rec("r", 21000, ["Roof"])] });
    expect(r.recoverableCents).toBe(500_000);
    expect(totals(c).missingReceipts).toBe(1);
  });
  it("never negative; depreciation already recovered lowers holdback", () => {
    const c = base({ items: [roof], payments: [pay("p", "2026-08-15", 15000, ["Roof"]), pay("d", "2026-10-01", 2000, ["Roof"], "depreciation")],
      receipts: [rec("r", 10000, ["Roof"])] });
    const [s] = summarize(c);
    expect(s.pendingDepCents).toBe(300_000);
    expect(s.recoverableCents).toBe(0);
  });
  it("spending only counts above the ACV owed (review Ö3)", () => {
    // no ACV paid yet, $3,000 spent: nothing recoverable, ACV still owed
    let [s] = summarize(base({ items: [roof], receipts: [rec("r", 3000, ["Roof"])] }));
    expect(s.recoverableCents).toBe(0);
    expect(s.acvOwedCents).toBe(1_500_000);
    // partial ACV ($10,000) and $18,000 spent: only the part above ACV ($15,000) is depreciation
    [s] = summarize(base({ items: [roof], payments: [pay("p", "2026-08-15", 10000, ["Roof"])], receipts: [rec("r", 18000, ["Roof"])] }));
    expect(s.recoverableCents).toBe(300_000);
    expect(s.acvOwedCents).toBe(500_000);
    // depreciation partly released, spent above RCV: the rest of the holdback
    [s] = summarize(base({ items: [roof], payments: [pay("p", "2026-08-15", 15000, ["Roof"]), pay("d", "2026-10-01", 2000, ["Roof"], "depreciation")],
      receipts: [rec("r", 21000, ["Roof"])] }));
    expect(s.recoverableCents).toBe(300_000);
    expect(s.acvOwedCents).toBe(0);
    expect(totals(base({ items: [roof], receipts: [rec("r", 3000, ["Roof"])] })).acvOwedCents).toBe(1_500_000);
  });
  it("splits a payment across items by ACV and a receipt by RCV", () => {
    const a = item("A", 1000, 0), b = item("B", 3000, 1000);
    const c = base({ items: [a, b], payments: [pay("p", "2026-08-15", 3000, ["A", "B"])], receipts: [rec("r", 400, ["A", "B"])] });
    const [sa, sb] = summarize(c);
    expect([sa.paidCents, sb.paidCents]).toEqual([100_000, 200_000]);
    expect([sa.spentCents, sb.spentCents]).toEqual([10_000, 30_000]);
  });
  it("counts unallocated payments in the file total", () => {
    const t = totals(base({ items: [roof], payments: [pay("p", "2026-08-15", 500, [])] }));
    expect(t.paidCents).toBe(50_000);
    expect(t.unallocatedPaidCents).toBe(50_000);
  });
  it("removeItem unlinks payments and receipts", () => {
    const c = removeItem(base({ items: [roof], payments: [pay("p", "2026-08-15", 1, ["Roof"])], receipts: [rec("r", 1, ["Roof"])] }), "Roof");
    expect(c.items).toHaveLength(0);
    expect(c.payments[0].itemIds).toEqual([]);
    expect(c.receipts[0].itemIds).toEqual([]);
  });
});

describe("alerts (acceptance 4)", () => {
  const c = (start: string) => base({ windowStart: "loss", windowKind: "custom", customDays: 1, lossDate: start,
    items: [item("Roof", 20000, 5000), item("Fence", 4000, 1000)], payments: [pay("p", start, 15000, ["Roof"])], receipts: [rec("r", 18000, ["Roof"])] });
  it("warns 20 days out with the claimable total and missing receipts", () => {
    const a = alertFor({ ...c("2026-07-01"), customDays: 190 }, "2026-12-18"); // deadline 2027-01-07
    expect(a).toEqual({ level: "soon", daysLeft: 20, recoverableCents: 300_000, missingReceipts: 1, itemCount: 2 });
  });
  it("no warning 60 days out, passed after deadline", () => {
    expect(alertFor({ ...c("2026-07-01"), customDays: 230 }, "2026-12-18").level).toBe("none");
    expect(alertFor({ ...c("2026-07-01"), customDays: 100 }, "2026-12-18").level).toBe("passed");
    expect(alertFor({ ...c("2026-07-01"), customDays: 170 }, "2026-12-18").level).toBe("soon"); // 0 days left
  });
});

describe("alerts stop once nothing is left to recover (review Y4)", () => {
  const roof = item("Roof", 20000, 5000);
  const settled = base({ windowStart: "loss", items: [roof],
    payments: [pay("p", "2026-07-02", 15000, ["Roof"]), pay("d", "2026-09-01", 5000, ["Roof"], "depreciation")], receipts: [rec("r", 20000, ["Roof"])] });
  it("no alert when all holdback has been released", () => {
    expect(alertFor(settled, "2026-12-20").level).toBe("none");
    expect(alertFor(settled, "2027-03-01").level).toBe("none");
    expect(isSettled(settled)).toBe(true);
  });
  it("a claim without items still warns", () => {
    expect(alertFor(base({ windowStart: "loss" }), "2027-03-01").level).toBe("passed");
    expect(isSettled(base())).toBe(false);
  });
});

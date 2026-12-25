import { describe, expect, it } from "vitest";
import { dateOrder, nightsBetween, parseDate } from "@/lib/parse";
import { readingNotes, reconcile, toInvoiceLines, toPmsLines } from "@/lib/reconcile";
import { markOf, restoreMarks, setMarks, updateStored, parseMarks, type Marks } from "@/lib/marks";

const inv = (id: string, amount: string, commission: string) => ({ id, amount, commission });
const pms = (id: string, amount: string, status: string) => ({ id, amount, status });
const run = (i: Record<string, string>[], p: Record<string, string>[]) => reconcile(toInvoiceLines(i), toPmsLines(p), 15);

describe("invoices that print commission with a minus (Ö1)", () => {
  const p = [pms("N1", "1000", "Cancelled"), pms("N2", "1000", "No-show"), pms("N3", "1000", "Out")];
  it("flags them like any other charge and says so", () => {
    const i = [inv("N1", "1000", "-150"), inv("N2", "1000", "-150"), inv("N3", "1000", "-180")];
    expect(run(i, p).map((r) => [r.reasons[0], r.overpaid])).toEqual([["cancelled", 150], ["noshow", 150], ["rate", 30]]);
    expect(readingNotes(i).commission).toEqual({ flipped: true, credits: 0 });
  });
  it("keeps credits as credits in such a file", () => {
    for (const credit of [inv("N1", "1000", "150"), inv("N1", "-1000", "150"), inv("N1", "-1000", "-150")]) {
      const i = [inv("N1", "1000", "-150"), credit, inv("N2", "1000", "-150"), inv("N3", "1000", "-150")];
      expect(run(i, p).map((r) => r.overpaid)).toEqual([0, 150, 0]);
      expect(readingNotes(i).commission).toEqual({ flipped: true, credits: 1 });
    }
  });
  it("leaves single credit rows alone in a normal file", () => {
    const i = [inv("N1", "1000", "-150"), inv("N2", "1000", "150"), inv("N3", "1000", "150")];
    const r = run(i, p);
    expect(r.map((x) => x.charged)).toEqual([-150, 150, 150]);
    expect(r[0].category).toBe("matched");
    expect(readingNotes(i).commission).toEqual({ flipped: false, credits: 1 });
  });
  it("does not take a credit note with negative amounts for charges", () => {
    const i = [inv("N1", "-1000", "-150"), inv("N2", "-1000", "-150")];
    expect(toInvoiceLines(i).map((l) => l.commission)).toEqual([-150, -150]);
  });
  it("does not call a credit 'below your contract rate'", () => {
    const i = [inv("N3", "1000", "-150"), inv("N1", "1000", "150"), inv("N2", "1000", "150")];
    expect(run(i, p)[0].belowRate).toBe(false);
  });
});

describe("month/day dates (Ö2)", () => {
  it("finds the order from the whole file", () => {
    expect(dateOrder(["11/05/2026", "11/20/2026"])).toEqual({ order: "mdy", ambiguous: null, numeric: true });
    expect(dateOrder(["05/11/2026", "20/11/2026"])).toEqual({ order: "dmy", ambiguous: null, numeric: true });
    expect(dateOrder(["11/05/2026", "11/08/2026"])).toEqual({ order: null, ambiguous: "11/05/2026", numeric: true });
    expect(dateOrder(["11/05/2026", "20/11/2026", "11/20/2026"])).toEqual({ order: null, ambiguous: "11/05/2026", numeric: true });
    expect(dateOrder(["2026-11-05", "05.11.2026", "1 Nov 2026", undefined])).toEqual({ order: null, ambiguous: null, numeric: false });
    expect(dateOrder(["11/11/2026"]).ambiguous).toBeNull();
  });
  it("reads dates in that order; dotted dates stay day.month", () => {
    expect(nightsBetween("11/05/2026", "11/08/2026", "mdy")).toBe(3);
    expect(parseDate("11-05-2026", "mdy")).toBe(parseDate("2026-11-05"));
    expect(parseDate("05.11.2026", "mdy")).toBe(parseDate("2026-11-05"));
    expect(parseDate("11/05/2026")).toBe(parseDate("2026-05-11"));
    expect(parseDate("20/11/2026", "mdy")).toBe(parseDate("2026-11-20"));
  });
  const us = [{ id: "U1", checkIn: "11/05/2026", checkOut: "11/08/2026" }, { id: "U4", checkIn: "11/20/2026", checkOut: "11/22/2026" }];
  it("counts nights in both files with it", () => {
    expect(toInvoiceLines(us).map((l) => l.nights)).toEqual([3, 2]);
    expect(toPmsLines(us).map((l) => l.nights)).toEqual([3, 2]);
  });
  it("reports dates that stay unclear and accepts the user's choice", () => {
    const one = us.slice(0, 1);
    expect(readingNotes(one).dates).toMatchObject({ order: null, ambiguous: "11/05/2026" });
    expect(readingNotes(one, "mdy").dates).toMatchObject({ order: "mdy", ambiguous: null });
    expect(toInvoiceLines(one, "mdy")[0].nights).toBe(3);
    expect(toPmsLines(one, {}, "mdy")[0].nights).toBe(3);
    expect(readingNotes([{ ...one[0], nights: "3" }]).dates.ambiguous).toBeNull(); // the nights column decides
  });
});

describe("marks shared between tabs (K1)", () => {
  const store = (initial: string | null, broken = false) => {
    let v = initial;
    return { getItem: () => v, setItem: (_: string, x: string) => { if (broken) throw new Error("full"); v = x; } };
  };
  it("adds to what another tab stored instead of replacing it", () => {
    const s = store('{"BK-1003":"disputed"}');
    const n = updateStored(s, "k", {} as Marks, parseMarks, (m) => setMarks(m, ["BK-1005"], "disputed"));
    expect(n).toEqual({ "BK-1003": "disputed", "BK-1005": "disputed" });
    expect(parseMarks(s.getItem())).toEqual(n);
  });
  it("falls back to this tab's values when storage does not work", () => {
    const cur: Marks = { A: "credited" };
    expect(updateStored(store(null, true), "k", cur, parseMarks, (m) => setMarks(m, ["B"], "disputed"))).toEqual({ A: "credited", B: "disputed" });
  });
  it("can be put back one by one", () => {
    const before: Marks = { A: "credited", C: "rejected" };
    const after = setMarks(before, ["A", "B"], "disputed");
    const back = restoreMarks(after, [["A", markOf(before, "A")], ["B", markOf(before, "B")]]);
    expect(back).toEqual(before);
  });
});

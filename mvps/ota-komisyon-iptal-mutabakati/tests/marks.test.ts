import { describe, expect, it } from "vitest";
import { reconcile } from "@/lib/reconcile";
import { markTotals, markOf, parseMarks, setMarks } from "@/lib/marks";

describe("dispute marks", () => {
  it("are kept per reservation number, ignoring case, spaces and #", () => {
    const m = setMarks({}, ["#a 1"], "disputed");
    expect(markOf(m, "A1")).toBe("disputed");
    expect(markOf(m, "A2")).toBe("open");
  });
  it("are removed when set back to open, without changing the original", () => {
    const m = setMarks({}, ["A1", "A2"], "credited");
    expect(setMarks(m, ["A1"], "open")).toEqual({ A2: "credited" });
    expect(m).toEqual({ A1: "credited", A2: "credited" });
  });
  it("ignore damaged stored data", () => {
    for (const s of [null, "", "{", "null", "[]", "3"]) expect(parseMarks(s)).toEqual({});
    expect(parseMarks('{"A1":"disputed","A2":"other","A3":1}')).toEqual({ A1: "disputed" });
  });
  it("do not confuse a reservation number with a built-in property", () => {
    expect(markOf({}, "constructor")).toBe("open");
    expect(markOf(parseMarks('{"__PROTO__":"disputed"}'), "__proto__")).toBe("disputed");
  });
  it("add up overpaid amounts of suspect lines by mark", () => {
    const line = (id: string) => ({ id, amount: 100, commission: 15.1, nights: 1 });
    const rows = reconcile(["A", "B", "C", "D"].map(line),
      ["A", "B", "C"].map((id) => ({ id, amount: 100, nights: 1, status: "cancelled" as const, fee: null })), 15);
    const t = markTotals(rows, { A: "disputed", B: "disputed", D: "disputed" });
    expect(t.disputed).toEqual({ count: 2, amount: 30.2 });
    expect(t.open).toEqual({ count: 1, amount: 15.1 });
    expect(t.credited).toEqual({ count: 0, amount: 0 });
  });
});

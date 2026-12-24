import { describe, expect, it } from "vitest";
import { reconcile } from "@/lib/reconcile";
import { nextSort, viewRows } from "@/lib/view";

const inv = (id: string, amount: number, commission: number) => ({ id, amount, commission, nights: 2 });
const pms = (id: string, amount: number, status: "active" | "cancelled" = "active") => ({ id, amount, status, nights: 2, fee: null });
// A2 matched, A10 suspect (30 over), B1 suspect (45 over), C1 only on the invoice, D1 only in the PMS.
const rows = reconcile(
  [inv("A2", 100, 15), inv("A10", 200, 30), inv("B1", 300, 45), inv("C1", 400, 60)],
  [pms("A2", 100), pms("A10", 200, "cancelled"), pms("B1", 300, "cancelled"), pms("D1", 50)], 15);
const ids = (o: Parameters<typeof viewRows>[1]) => viewRows(rows, o).map((r) => r.id);

describe("viewRows", () => {
  it("lists suspects first by default", () => {
    expect(ids({})).toEqual(["A10", "B1", "C1", "D1", "A2"]);
  });
  it("filters by result and by part of the reservation number", () => {
    expect(ids({ category: "suspect" })).toEqual(["A10", "B1"]);
    expect(ids({ query: " #a " })).toEqual(["A10", "A2"]);
    expect(ids({ category: "suspect", query: "b" })).toEqual(["B1"]);
    expect(ids({ query: "zzz" })).toEqual([]);
  });
  it("sorts by number with empty values last in both directions", () => {
    expect(ids({ sort: { by: "charged", dir: "desc" } })).toEqual(["C1", "B1", "A10", "A2", "D1"]);
    expect(ids({ sort: { by: "charged", dir: "asc" } })).toEqual(["A2", "A10", "B1", "C1", "D1"]);
    expect(ids({ sort: { by: "overpaid", dir: "desc" } }).slice(0, 2)).toEqual(["B1", "A10"]);
  });
  it("sorts reservation numbers naturally", () => {
    expect(ids({ sort: { by: "id", dir: "asc" } })).toEqual(["A2", "A10", "B1", "C1", "D1"]);
  });
  it("does not change the input order", () => {
    const before = rows.map((r) => r.id);
    ids({ sort: { by: "id", dir: "desc" } });
    expect(rows.map((r) => r.id)).toEqual(before);
  });
});

describe("nextSort", () => {
  it("cycles first direction, reverse, default", () => {
    const a = nextSort(null, "overpaid");
    expect(a).toEqual({ by: "overpaid", dir: "desc" });
    const b = nextSort(a, "overpaid");
    expect(b).toEqual({ by: "overpaid", dir: "asc" });
    expect(nextSort(b, "overpaid")).toBeNull();
    expect(nextSort(b, "id")).toEqual({ by: "id", dir: "asc" });
  });
});

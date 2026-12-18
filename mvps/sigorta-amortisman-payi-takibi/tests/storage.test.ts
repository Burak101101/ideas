import { describe, expect, it } from "vitest";
import { parseStored, serialize } from "../lib/storage";
import { base, item, pay, rec } from "./helpers";
describe("storage", () => {
  it("round-trips", () => {
    const c = base({ items: [item("Roof", 1, 0)], payments: [pay("p", "2026-08-15", 1, ["Roof"])],
      receipts: [rec("r", 1, ["Roof"], { attachment: { name: "a.pdf", type: "application/pdf", dataUrl: "data:application/pdf;base64,AA" } })] });
    expect(parseStored(serialize([c]))).toEqual([c]);
  });
  it("drops invalid data", () => {
    expect(parseStored("nope")).toEqual([]);
    expect(parseStored(null)).toEqual([]);
    expect(parseStored(JSON.stringify({ claims: [{ id: 1 }, { ...base(), lossDate: "x" }] }))).toEqual([]);
    const bad = { ...base(), items: [{ ...item("x", 1, 2) }], receipts: [rec("r", 1, [], { attachment: { name: "a", type: "t", dataUrl: "javascript:alert(1)" } })] };
    const [c] = parseStored(JSON.stringify({ claims: [bad] }));
    expect(c.items).toEqual([]);
    expect(c.receipts).toEqual([]);
  });
});

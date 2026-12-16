import { describe, it, expect } from "vitest";
import { parseStored, serialize } from "../lib/storage";

const good = { id: "a", client: "Acme", number: "1", amountPence: 100, issueDate: "2026-01-01", dueDate: "2026-01-31", paidDate: null };

describe("storage", () => {
  it("round-trips invoices", () => {
    expect(parseStored(serialize([good]))).toEqual([good]);
  });
  it("tolerates missing/corrupt data", () => {
    expect(parseStored(null)).toEqual([]);
    expect(parseStored("{not json")).toEqual([]);
    expect(parseStored(JSON.stringify({ v: 1, invoices: "x" }))).toEqual([]);
  });
  it("drops malformed rows but keeps valid ones", () => {
    const bad = { ...good, id: "b", dueDate: "2026-02-31" };
    const neg = { ...good, id: "c", amountPence: -1 };
    expect(parseStored(JSON.stringify({ v: 1, invoices: [good, bad, neg, 5] }))).toEqual([good]);
  });
});

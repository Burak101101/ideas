import { describe, expect, it } from "vitest";
import { exportJson, loadData, parseImport, saveData, STORAGE_KEY } from "../lib/storage";
import type { Grant } from "../lib/model";

const sample: Grant[] = [
  {
    id: "g1",
    funder: "River Fund",
    name: "Youth",
    amountCents: 5_000_000,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    reports: [{ id: "r1", kind: "financial", title: "", dueDate: "2026-12-07", status: "pending" }],
    budget: [{ id: "l1", name: "Staff", plannedCents: 100_000 }],
    expenses: [{ id: "e1", lineId: "l1", date: "2026-02-01", amountCents: 25_000, note: "Jan" }],
  },
];

function memStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}

describe("storage", () => {
  it("round-trips through localStorage", () => {
    const s = memStorage();
    expect(saveData(s, sample)).toBe(true);
    expect(s.m.has(STORAGE_KEY)).toBe(true);
    expect(loadData(s)).toEqual(sample);
  });
  it("returns empty for missing or corrupt data", () => {
    expect(loadData(memStorage())).toEqual([]);
    const s = memStorage();
    s.setItem(STORAGE_KEY, "{not json");
    expect(loadData(s)).toEqual([]);
  });
  it("reports failure when storage throws", () => {
    expect(saveData({ setItem: () => { throw new Error("quota"); } }, sample)).toBe(false);
  });
});

describe("export / import", () => {
  it("exports versioned JSON that imports back to the same data", () => {
    const text = exportJson(sample, new Date("2026-11-30T10:00:00Z"));
    const parsed = JSON.parse(text);
    expect(parsed.format).toBe("grant-report-calendar");
    expect(parsed.version).toBe(1);
    expect(parseImport(text)).toEqual({ grants: sample, error: null });
  });
  it("rejects non-JSON and foreign files", () => {
    expect(parseImport("hello").error).toMatch(/not valid JSON/i);
    expect(parseImport('{"a":1}').error).toMatch(/not an export/i);
  });
  it("rejects files with invalid records instead of silently dropping them", () => {
    const bad = JSON.parse(exportJson(sample));
    bad.grants[0].reports[0].dueDate = "12/07/2026";
    expect(parseImport(JSON.stringify(bad)).error).toMatch(/invalid/i);
    const bad2 = JSON.parse(exportJson(sample));
    bad2.grants[0].expenses[0].lineId = "nope";
    expect(parseImport(JSON.stringify(bad2)).error).toMatch(/invalid/i);
  });
});

import { describe, expect, it } from "vitest";
import { emptyLedger, type Ledger } from "@/lib/ledger";
import { exportJson, loadData, parseImport, saveData } from "@/lib/storage";

const sample: Ledger = {
  jobs: [{ id: "a", date: "2026-11-01", company: "Acme", orderNo: "77", feeCents: 15000 }],
  payments: [{ id: "p", date: "2026-11-10", description: "ACH", amountCents: 15000 }],
  allocations: [{ id: "x", paymentId: "p", jobId: "a", amountCents: 15000 }],
  settings: { overdueDays: 30 },
};

function mem() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

describe("storage", () => {
  it("round-trips through storage", () => {
    const s = mem();
    expect(saveData(s, sample)).toBe(true);
    expect(loadData(s)).toEqual(sample);
  });
  it("returns an empty ledger for missing/corrupt data", () => {
    expect(loadData(mem())).toEqual(emptyLedger());
    const s = mem();
    s.setItem("signing-fee-matcher:v1", "{nope");
    expect(loadData(s)).toEqual(emptyLedger());
  });
  it("export → import round-trips", () => {
    const r = parseImport(exportJson(sample, new Date("2026-12-01T00:00:00Z")));
    expect(r.error).toBeNull();
    expect(r.ledger).toEqual(sample);
  });
  it("rejects a backup where a job got more than its fee", () => {
    const over = JSON.parse(exportJson(sample));
    over.ledger.payments.push({ id: "q", date: "2026-11-11", description: "ACH 2", amountCents: 5000 });
    over.ledger.allocations.push({ id: "y", paymentId: "q", jobId: "a", amountCents: 5000 });
    expect(parseImport(JSON.stringify(over)).error).toMatch(/invalid/);
    over.ledger.jobs[0].feeCents = 20000;
    expect(parseImport(JSON.stringify(over)).error).toBeNull();
  });
  it("rejects foreign, malformed or inconsistent files entirely", () => {
    expect(parseImport("nope").error).toMatch(/not valid JSON/);
    expect(parseImport('{"a":1}').error).toMatch(/not an export/);
    const bad = JSON.parse(exportJson(sample));
    bad.ledger.allocations[0].jobId = "missing";
    expect(parseImport(JSON.stringify(bad)).error).toMatch(/invalid/);
    const bad2 = JSON.parse(exportJson(sample));
    bad2.ledger.jobs[0].feeCents = -1;
    expect(parseImport(JSON.stringify(bad2)).error).toMatch(/invalid/);
  });
});

import { describe, expect, it } from "vitest";
import { emptyState, loadState, saveState, STORAGE_KEY, isState } from "@/lib/storage";

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
};

describe("storage", () => {
  it("round-trips state", () => {
    const s = mem();
    const st = {
      ...emptyState(),
      countries: ["DE", "FR"],
      products: [{ id: "a", name: "A", sku: "", grams: { paper: 1, plastic: 0, glass: 0, metal: 0 } }],
      orders: [{ country: "DE", productId: "a", quantity: 2 }],
      ordersFile: "orders.csv",
      registrations: { DE: { number: "DE123", date: "2026-09-01", representative: "" } },
      scheduleChoice: { IT: "it-monthly" },
    };
    expect(saveState(s, st)).toBe(true);
    expect(loadState(s)).toEqual(st);
  });
  it("returns empty state on garbage or invalid data", () => {
    const s = mem();
    s.m.set(STORAGE_KEY, "{nope");
    expect(loadState(s)).toEqual(emptyState());
    s.m.set(STORAGE_KEY, JSON.stringify({ ...emptyState(), products: [{ id: 1 }] }));
    expect(loadState(s)).toEqual(emptyState());
    expect(loadState(undefined)).toEqual(emptyState());
  });
  it("rejects negative weights and bad dates", () => {
    expect(isState({ ...emptyState(), products: [{ id: "a", name: "A", sku: "", grams: { paper: -1, plastic: 0, glass: 0, metal: 0 } }] })).toBe(false);
    expect(isState({ ...emptyState(), registrations: { DE: { number: "", date: "2026-13-01", representative: "" } } })).toBe(false);
  });
  it("reports failure when storage throws", () => {
    expect(saveState({ setItem: () => { throw new Error("full"); } }, emptyState())).toBe(false);
  });
});

describe("storage v1 compatibility", () => {
  it("accepts dated orders and a period choice, and older state without them", () => {
    expect(isState({ ...emptyState(), orders: [{ country: "DE", productId: "a", quantity: 1, date: "2026-11-03" }], period: "2026" })).toBe(true);
    expect(isState({ ...emptyState(), orders: [{ country: "DE", productId: "a", quantity: 1, date: "nope" }] })).toBe(false);
    const { period: _p, ...old } = emptyState();
    expect(isState(old)).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { validateClaimForm, validateItemForm, validateMoneyEntry } from "../lib/validate";
describe("validate", () => {
  it("claim form", () => {
    expect(validateClaimForm({ name: " Oak ", lossDate: "2026-07-01", windowKind: "180", customDays: "" }, "2026-12-18"))
      .toEqual({ ok: true, value: { name: "Oak", lossDate: "2026-07-01", customDays: null } });
    expect(validateClaimForm({ name: "", lossDate: "2026-07-01", windowKind: "180", customDays: "" }, "2026-12-18").ok).toBe(false);
    expect(validateClaimForm({ name: "a", lossDate: "2027-01-01", windowKind: "180", customDays: "" }, "2026-12-18").ok).toBe(false);
    expect(validateClaimForm({ name: "a", lossDate: "2026-07-01", windowKind: "custom", customDays: "0" }, "2026-12-18").ok).toBe(false);
    expect(validateClaimForm({ name: "a", lossDate: "2026-07-01", windowKind: "custom", customDays: "90" }, "2026-12-18"))
      .toMatchObject({ ok: true, value: { customDays: 90 } });
  });
  it("item form", () => {
    expect(validateItemForm({ name: "Roof", rcv: "20,000", dep: "5000" })).toEqual({ ok: true, value: { name: "Roof", rcvCents: 2_000_000, depCents: 500_000 } });
    expect(validateItemForm({ name: "Roof", rcv: "100", dep: "200" }).ok).toBe(false);
    expect(validateItemForm({ name: "Roof", rcv: "0", dep: "" }).ok).toBe(false);
    expect(validateItemForm({ name: "Roof", rcv: "100", dep: "" })).toMatchObject({ ok: true, value: { depCents: 0 } });
  });
  it("money entries", () => {
    expect(validateMoneyEntry({ date: "2026-08-15", amount: "15000", text: "" }, "2026-07-01", "2026-12-18", "payment").ok).toBe(true);
    expect(validateMoneyEntry({ date: "2026-06-15", amount: "1", text: "" }, "2026-07-01", "2026-12-18", "payment").ok).toBe(false);
    expect(validateMoneyEntry({ date: "2026-12-19", amount: "1", text: "" }, "2026-07-01", "2026-12-18", "payment").ok).toBe(false);
    expect(validateMoneyEntry({ date: "2026-08-15", amount: "x", text: "" }, "2026-07-01", "2026-12-18", "payment").ok).toBe(false);
  });
});

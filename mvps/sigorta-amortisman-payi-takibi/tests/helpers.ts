import type { Claim, Item, Payment, Receipt } from "../lib/claim";
export const base = (o: Partial<Claim> = {}): Claim => ({
  id: "c1", name: "12 Oak St", lossDate: "2026-07-01", policyType: "Homeowners (HO-3)",
  windowKind: "180", customDays: null, windowStart: "lastAcv",
  insurer: "", policyNumber: "", claimNumber: "", insuredName: "", propertyAddress: "", contact: "",
  items: [], payments: [], receipts: [], ...o,
});
export const item = (id: string, rcv: number, dep: number, o: Partial<Item> = {}): Item =>
  ({ id, name: id, category: "structure", rcvCents: rcv * 100, depCents: dep * 100, ...o });
export const pay = (id: string, date: string, amt: number, itemIds: string[], kind: Payment["kind"] = "acv"): Payment =>
  ({ id, date, amountCents: amt * 100, kind, itemIds, note: "" });
export const rec = (id: string, amt: number, itemIds: string[], o: Partial<Receipt> = {}): Receipt =>
  ({ id, date: "2026-09-01", amountCents: amt * 100, description: id, itemIds, attachment: null, ...o });

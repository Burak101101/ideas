import { addDays, addYears, diffDays } from "./dates";
import { splitProportional } from "./money";

export type Category = "structure" | "contents";
export type WindowKind = "180" | "365" | "custom";
export type WindowStart = "loss" | "lastAcv";
export type PaymentKind = "acv" | "depreciation";
export const POLICY_TYPES = ["Homeowners (HO-3)", "Homeowners (HO-5)", "Condo (HO-6)", "Renters (HO-4)", "Dwelling fire", "Other"] as const;

export interface Item { id: string; name: string; category: Category; rcvCents: number; depCents: number }
export interface Payment { id: string; date: string; amountCents: number; kind: PaymentKind; itemIds: string[]; note: string }
export interface Attachment { name: string; type: string; dataUrl: string }
export interface Receipt { id: string; date: string; amountCents: number; description: string; itemIds: string[]; attachment: Attachment | null }

export interface Claim {
  id: string;
  name: string;
  lossDate: string;
  policyType: string;
  windowKind: WindowKind;
  customDays: number | null;
  windowStart: WindowStart;
  /** Optional identification printed on the claim letter and CSV ("" when unknown). */
  insurer: string;
  policyNumber: string;
  claimNumber: string;
  insuredName: string;
  propertyAddress: string;
  contact: string;
  items: Item[];
  payments: Payment[];
  receipts: Receipt[];
}

export const ID_FIELDS = [
  ["insurer", "Insurer"],
  ["policyNumber", "Policy number"],
  ["claimNumber", "Claim number"],
  ["insuredName", "Insured"],
  ["propertyAddress", "Property address"],
  ["contact", "Contact"],
] as const;
export type IdField = (typeof ID_FIELDS)[number][0];

export const WARN_DAYS = 30;

/** Date the deadline clock starts from, or null when it waits for an ACV payment that has not arrived. */
export function clockStart(c: Claim): string | null {
  if (c.windowStart === "loss") return c.lossDate;
  const acv = c.payments.filter((p) => p.kind === "acv").map((p) => p.date).sort();
  return acv.length ? acv[acv.length - 1] : null;
}

export function deadline(c: Claim): string | null {
  const start = clockStart(c);
  if (!start) return null;
  if (c.windowKind === "180") return addDays(start, 180);
  if (c.windowKind === "365") return addYears(start, 1);
  return c.customDays && c.customDays > 0 ? addDays(start, c.customDays) : null;
}

export const daysLeft = (c: Claim, today: string) => {
  const d = deadline(c);
  return d === null ? null : diffDays(today, d);
};

/** Amount of each linked document that lands on each item (proportional to the item's ACV for payments, RCV for receipts). */
function allocate(amount: number, ids: string[], items: Item[], weight: (i: Item) => number) {
  const linked = ids.map((id) => items.find((i) => i.id === id)).filter((i): i is Item => !!i);
  const parts = splitProportional(amount, linked.map(weight));
  return new Map(linked.map((i, k) => [i.id, parts[k]]));
}

export interface ItemSummary {
  item: Item;
  acvCents: number;
  paidCents: number;
  remainingCents: number;
  pendingDepCents: number;
  /** ACV the insurer still owes on this item (paid so far is below RCV − depreciation). */
  acvOwedCents: number;
  spentCents: number;
  recoverableCents: number;
  receipts: Receipt[];
  missingReceipt: boolean;
}

export function summarize(c: Claim): ItemSummary[] {
  const paid = new Map<string, number>();
  const spent = new Map<string, number>();
  for (const p of c.payments)
    for (const [id, v] of allocate(p.amountCents, p.itemIds, c.items, (i) => i.rcvCents - i.depCents))
      paid.set(id, (paid.get(id) ?? 0) + v);
  for (const r of c.receipts)
    for (const [id, v] of allocate(r.amountCents, r.itemIds, c.items, (i) => i.rcvCents))
      spent.set(id, (spent.get(id) ?? 0) + v);
  return c.items.map((item) => {
    const paidCents = paid.get(item.id) ?? 0;
    const spentCents = spent.get(item.id) ?? 0;
    const remainingCents = Math.max(0, item.rcvCents - paidCents);
    const pendingDepCents = Math.min(item.depCents, remainingCents);
    const receipts = c.receipts.filter((r) => r.itemIds.includes(item.id));
    const acvCents = item.rcvCents - item.depCents;
    return {
      item,
      acvCents,
      paidCents,
      remainingCents,
      pendingDepCents,
      acvOwedCents: Math.max(0, acvCents - paidCents),
      spentCents,
      // Only spending above the ACV (or above what has already been paid, if more) is withheld depreciation.
      recoverableCents: Math.max(0, Math.min(spentCents - Math.max(paidCents, acvCents), pendingDepCents)),
      receipts,
      missingReceipt: pendingDepCents > 0 && receipts.length === 0,
    };
  });
}

export interface Totals {
  rcvCents: number; depCents: number; paidCents: number; unallocatedPaidCents: number;
  remainingCents: number; pendingDepCents: number; acvOwedCents: number; spentCents: number; recoverableCents: number; missingReceipts: number;
}

export function totals(c: Claim): Totals {
  const rows = summarize(c);
  const sum = (f: (r: ItemSummary) => number) => rows.reduce((a, r) => a + f(r), 0);
  const allPaid = c.payments.reduce((a, p) => a + p.amountCents, 0);
  const allocated = sum((r) => r.paidCents);
  return {
    rcvCents: sum((r) => r.item.rcvCents),
    depCents: sum((r) => r.item.depCents),
    paidCents: allPaid,
    unallocatedPaidCents: allPaid - allocated,
    remainingCents: sum((r) => r.remainingCents),
    pendingDepCents: sum((r) => r.pendingDepCents),
    acvOwedCents: sum((r) => r.acvOwedCents),
    spentCents: sum((r) => r.spentCents),
    recoverableCents: sum((r) => r.recoverableCents),
    missingReceipts: rows.filter((r) => r.missingReceipt).length,
  };
}

export type AlertLevel = "none" | "soon" | "passed";
export interface DeadlineAlert { level: AlertLevel; daysLeft: number | null; recoverableCents: number; missingReceipts: number; itemCount: number }

/** Items are entered and no depreciation is held back any more: nothing left to claim, so no deadline warnings. */
export const isSettled = (c: Claim) => c.items.length > 0 && totals(c).pendingDepCents === 0;

export function alertFor(c: Claim, today: string): DeadlineAlert {
  const left = daysLeft(c, today);
  const t = totals(c);
  const level: AlertLevel = left === null || isSettled(c) ? "none" : left < 0 ? "passed" : left <= WARN_DAYS ? "soon" : "none";
  return { level, daysLeft: left, recoverableCents: t.recoverableCents, missingReceipts: t.missingReceipts, itemCount: c.items.length };
}

export function windowLabel(c: Claim) {
  const len = c.windowKind === "180" ? "180 days" : c.windowKind === "365" ? "1 year" : `${c.customDays ?? "?"} days`;
  return `${len} from ${c.windowStart === "loss" ? "the date of loss" : "the last ACV payment"}`;
}

/** Remove an item and drop its links from payments and receipts. */
export function removeItem(c: Claim, itemId: string): Claim {
  const unlink = <T extends { itemIds: string[] }>(x: T) => ({ ...x, itemIds: x.itemIds.filter((i) => i !== itemId) });
  return { ...c, items: c.items.filter((i) => i.id !== itemId), payments: c.payments.map(unlink), receipts: c.receipts.map(unlink) };
}

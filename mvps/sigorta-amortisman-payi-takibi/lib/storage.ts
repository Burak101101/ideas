import type { Claim, Item, Payment, Receipt } from "./claim";
import { isISODate } from "./dates";

export const STORAGE_KEY = "holdback-tracker:v1";

const cents = (x: unknown) => Number.isSafeInteger(x) && (x as number) >= 0;
const str = (x: unknown) => typeof x === "string";
const ids = (x: unknown) => Array.isArray(x) && x.every(str);

const item = (o: any): o is Item =>
  !!o && str(o.id) && str(o.name) && (o.category === "structure" || o.category === "contents")
  && cents(o.rcvCents) && cents(o.depCents) && o.depCents <= o.rcvCents;
const payment = (o: any): o is Payment =>
  !!o && str(o.id) && isISODate(o.date) && cents(o.amountCents) && (o.kind === "acv" || o.kind === "depreciation")
  && ids(o.itemIds) && str(o.note);
const receipt = (o: any): o is Receipt =>
  !!o && str(o.id) && isISODate(o.date) && cents(o.amountCents) && str(o.description) && ids(o.itemIds)
  && (o.attachment === null || (!!o.attachment && str(o.attachment.name) && str(o.attachment.type)
    && str(o.attachment.dataUrl) && o.attachment.dataUrl.startsWith("data:")));

function claim(o: any): Claim | null {
  if (!o || !str(o.id) || !str(o.name) || !o.name.trim() || !isISODate(o.lossDate) || !str(o.policyType)) return null;
  if (!["180", "365", "custom"].includes(o.windowKind) || !["loss", "lastAcv"].includes(o.windowStart)) return null;
  if (!(o.customDays === null || (Number.isInteger(o.customDays) && o.customDays > 0))) return null;
  if (!Array.isArray(o.items) || !Array.isArray(o.payments) || !Array.isArray(o.receipts)) return null;
  return {
    id: o.id, name: o.name, lossDate: o.lossDate, policyType: o.policyType, windowKind: o.windowKind,
    customDays: o.customDays, windowStart: o.windowStart,
    items: o.items.filter(item), payments: o.payments.filter(payment), receipts: o.receipts.filter(receipt),
  };
}

export function parseStored(raw: string | null): Claim[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data?.claims) ? data.claims.map(claim).filter((c: Claim | null): c is Claim => c !== null) : [];
  } catch {
    return [];
  }
}

export const serialize = (claims: Claim[]) => JSON.stringify({ v: 1, claims });

export function loadClaims(): Claim[] {
  try { return parseStored(localStorage.getItem(STORAGE_KEY)); } catch { return []; }
}

/** Returns false when the browser refuses to store (usually quota exceeded by attachments). */
export function saveClaims(claims: Claim[]): boolean {
  try { localStorage.setItem(STORAGE_KEY, serialize(claims)); return true; } catch { return false; }
}

export const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

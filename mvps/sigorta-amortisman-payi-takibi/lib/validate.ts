import { isISODate } from "./dates";
import { parseMoney } from "./money";

export const LIMITS = { name: 120, description: 200, note: 200, customDays: 3650, attachmentBytes: 1_000_000 };

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export function validateClaimForm(f: { name: string; lossDate: string; windowKind: string; customDays: string }, today: string):
  Result<{ name: string; lossDate: string; customDays: number | null }> {
  const name = f.name.trim();
  if (!name) return { ok: false, error: "Give the claim a name (for example the property address)." };
  if (name.length > LIMITS.name) return { ok: false, error: `Name must be ${LIMITS.name} characters or fewer.` };
  if (!isISODate(f.lossDate)) return { ok: false, error: "Enter the date of loss." };
  if (f.lossDate > today) return { ok: false, error: "The date of loss cannot be in the future." };
  let customDays: number | null = null;
  if (f.windowKind === "custom") {
    customDays = /^\d+$/.test(f.customDays.trim()) ? Number(f.customDays) : NaN;
    if (!(customDays >= 1 && customDays <= LIMITS.customDays)) return { ok: false, error: `Custom window must be 1–${LIMITS.customDays} days.` };
  }
  return { ok: true, value: { name, lossDate: f.lossDate, customDays } };
}

export function validateItemForm(f: { name: string; rcv: string; dep: string }):
  Result<{ name: string; rcvCents: number; depCents: number }> {
  const name = f.name.trim();
  if (!name) return { ok: false, error: "Enter the line item name." };
  if (name.length > LIMITS.name) return { ok: false, error: `Item name must be ${LIMITS.name} characters or fewer.` };
  const rcvCents = parseMoney(f.rcv);
  if (rcvCents === null || rcvCents === 0) return { ok: false, error: "Enter the replacement cost (RCV) in dollars, e.g. 20,000." };
  const depCents = f.dep.trim() === "" ? 0 : parseMoney(f.dep);
  if (depCents === null) return { ok: false, error: "Enter the depreciation withheld in dollars, e.g. 5,000." };
  if (depCents > rcvCents) return { ok: false, error: "Depreciation cannot be larger than the replacement cost." };
  return { ok: true, value: { name, rcvCents, depCents } };
}

export function validateMoneyEntry(f: { date: string; amount: string; text: string }, lossDate: string, today: string, what: string):
  Result<{ date: string; amountCents: number; text: string }> {
  if (!isISODate(f.date)) return { ok: false, error: `Enter the ${what} date.` };
  if (f.date < lossDate) return { ok: false, error: `The ${what} date cannot be before the date of loss.` };
  if (f.date > today) return { ok: false, error: `The ${what} date cannot be in the future.` };
  const amountCents = parseMoney(f.amount);
  if (amountCents === null || amountCents === 0) return { ok: false, error: `Enter the ${what} amount in dollars.` };
  const text = f.text.trim();
  if (text.length > LIMITS.description) return { ok: false, error: `Description must be ${LIMITS.description} characters or fewer.` };
  return { ok: true, value: { date: f.date, amountCents, text } };
}

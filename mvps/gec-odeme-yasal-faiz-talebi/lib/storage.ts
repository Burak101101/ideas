import { isISODate, type Invoice } from "./late";

export const STORAGE_KEY = "late-pay-ledger:v1";

function valid(x: unknown): x is Invoice {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "string" && typeof o.client === "string" && o.client.trim() !== ""
    && typeof o.number === "string" && Number.isInteger(o.amountPence) && (o.amountPence as number) > 0
    && isISODate(o.issueDate) && isISODate(o.dueDate)
    && (o.paidDate === null || isISODate(o.paidDate));
}

export function parseStored(raw: string | null): Invoice[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data?.invoices) ? data.invoices.filter(valid) : [];
  } catch {
    return [];
  }
}

export const serialize = (invoices: Invoice[]) => JSON.stringify({ v: 1, invoices });

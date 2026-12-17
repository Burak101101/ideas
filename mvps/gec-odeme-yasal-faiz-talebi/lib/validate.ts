import { addDays, daysBetween, isISODate, type Invoice } from "./late";
import { parseMoney } from "./ledger";

export const LIMITS = { client: 120, number: 40 };

export type Draft = { client: string; number: string; amount: string; issueDate: string; terms: string };
export type DraftValue = Pick<Invoice, "client" | "number" | "amountPence" | "issueDate" | "dueDate">;

export const longDate = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const termsOf = (inv: Pick<Invoice, "issueDate" | "dueDate">) => daysBetween(inv.issueDate, inv.dueDate);

export function dueFromDraft(d: Pick<Draft, "issueDate" | "terms">): string | null {
  const t = Number(d.terms);
  return isISODate(d.issueDate) && d.terms.trim() !== "" && Number.isInteger(t) && t >= 0 && t <= 365
    ? addDays(d.issueDate, t)
    : null;
}

/** Payment date must be a real date, not before the invoice date and not after the as-of date. */
export function paidDateError(inv: Pick<Invoice, "issueDate">, paid: string, asOf: string): string | null {
  if (!isISODate(paid)) return "Enter a valid payment date.";
  if (paid < inv.issueDate) return `Payment date can't be before the invoice date (${longDate(inv.issueDate)}).`;
  if (paid > asOf) return `Payment date can't be after the "Calculate as of" date (${longDate(asOf)}).`;
  return null;
}

export function validateDraft(d: Draft, existing: Invoice[], editingId: string | null): { errors: string[]; value: DraftValue | null } {
  const errors: string[] = [];
  const client = d.client.trim().replace(/\s+/g, " ");
  const number = d.number.trim();
  const amountPence = parseMoney(d.amount);
  const dueDate = dueFromDraft(d);
  if (!client) errors.push("Enter the client's name.");
  else if (client.length > LIMITS.client) errors.push(`Client name must be ${LIMITS.client} characters or fewer.`);
  if (!number) errors.push("Enter the invoice number.");
  else if (number.length > LIMITS.number) errors.push(`Invoice number must be ${LIMITS.number} characters or fewer.`);
  if (amountPence === null) errors.push("Enter an amount greater than £0, e.g. 1500 or 1,500.00.");
  if (!isISODate(d.issueDate)) errors.push("Enter the invoice date.");
  if (!dueDate) errors.push("Payment terms must be a whole number of days between 0 and 365.");
  const dup = existing.some(
    (i) => i.id !== editingId && i.number.trim().toLowerCase() === number.toLowerCase() && i.client.trim().replace(/\s+/g, " ").toLowerCase() === client.toLowerCase(),
  );
  if (dup) errors.push(`Invoice ${number} for ${client} is already in the ledger.`);
  const editing = editingId ? existing.find((i) => i.id === editingId) : undefined;
  if (editing?.paidDate && isISODate(d.issueDate) && editing.paidDate < d.issueDate) {
    errors.push(`The recorded payment date (${longDate(editing.paidDate)}) is before this invoice date — mark it unpaid first or change the date.`);
  }
  if (errors.length) return { errors, value: null };
  return { errors, value: { client, number, amountPence: amountPence!, issueDate: d.issueDate, dueDate: dueDate! } };
}

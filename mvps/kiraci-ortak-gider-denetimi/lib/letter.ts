import type { Item, Result } from "./calc";
import { deadline, formatDate, isDate } from "./dates";
import { formatMoney, formatPercent } from "./parse";
import { leaseFor } from "./state";
import type { Lease, Statement } from "./types";

export const DATE_MARK = "[[date]]";

export function missingForLetter(lease: Lease, st: Statement): string[] {
  const need: [string, string][] = [
    [lease.tenantName, "tenant name"],
    [lease.tenantAddress, "tenant address"],
    [lease.landlordName, "landlord name"],
    [lease.landlordAddress, "landlord address"],
    [lease.premises, "leased premises"],
    [st.year, "statement year"],
    [st.received, "date received"],
  ];
  return need.filter(([v]) => !v.trim()).map(([, label]) => label);
}

const owed = (cents: number) =>
  cents > 0 ? `${formatMoney(cents)} payable by us` : cents < 0 ? `${formatMoney(-cents)} due back to us` : "nothing owed by either side";

/** Letter with DATE_MARK in place of today's date, so an edited copy stays valid tomorrow. */
export function letterTemplate(current: Lease, st: Statement, r: Result, today: string): string {
  const lease = leaseFor(current, st);
  const f = (v: string, name: string) => v.trim() || `[${name}]`;
  const year = f(st.year, "year");
  const d = deadline(lease, { ...st, noticeSent: "" }, isDate(st.noticeSent) ? st.noticeSent : today);
  const p: string[] = [];
  p.push(`${f(lease.tenantName, "Tenant name")}\n${f(lease.tenantAddress, "Tenant address")}`);
  p.push(DATE_MARK);
  p.push(`${f(lease.landlordName, "Landlord name")}\n${f(lease.landlordAddress, "Landlord address")}`);
  p.push(
    `Re: ${r.over > 0 ? "Notice of dispute and request for records" : "Request for records"}: ${year} common area maintenance (CAM) reconciliation\nPremises: ${f(lease.premises, "Leased premises")}`,
  );
  p.push(`To ${f(lease.landlordName, "Landlord name")}:`);
  const received = isDate(st.received) ? `, which we received on ${formatDate(st.received)}` : "";
  p.push(`We have reviewed the ${year} CAM reconciliation statement for the premises above${received}.`);
  if (d.due && d.daysLeft !== null && d.daysLeft >= 0)
    p.push(`This letter is our written notice under the lease, given within the review period that ends on ${formatDate(d.due)}.`);

  if (r.over > 0 && r.claimed !== null && r.correct !== null) {
    p.push(
      `The statement charges us ${formatMoney(r.claimed)}. Based on our lease share of ${formatPercent(r.share.pct!)}${r.period.text ? ` for ${r.period.text}` : ""}, we calculate ${formatMoney(r.correct)}. We dispute the difference of ${formatMoney(r.over)}, made up as follows:`,
    );
    // Only what we object to is numbered; amounts that merely reconcile the total follow without a number.
    const point = (i: Item) => i.kind !== "rounding" && i.kind !== "offset";
    const text = (i: Item) => `${i.title}: ${formatMoney(i.amount)}\n${i.detail.replace(/\byour share\b/g, "our share")}`;
    r.items.filter(point).forEach((i, n) => p.push(`${n + 1}. ${text(i)}`));
    for (const i of r.items) if (!point(i)) p.push(text(i));
    p.push(`Total in dispute: ${formatMoney(r.over)}`);
    if (r.balance)
      p.push(
        `We have already paid ${formatMoney(r.balance.paid)} in monthly estimates for ${year}. The statement therefore leaves ${owed(r.balance.claimed)}; with the corrections above it is ${owed(r.balance.correct)}.`,
      );
    p.push(`Please send us a corrected statement and refund or credit any amount we have overpaid.`);
  } else {
    p.push("Before we accept the statement, we would like to check how our charge was calculated.");
  }

  const docs = [
    `the general ledger detail for each cost listed in the ${year} statement`,
    "invoices and contracts supporting those costs",
    `the calculation of our share, including the building's total leasable area`,
  ];
  if (lease.capPct.trim()) docs.push("the cap calculation, including last year's controllable costs");
  if (st.estimatesPaid.trim()) docs.push("a record of the monthly estimates we paid");
  p.push(`Please also send us copies of:\n${docs.map((x) => `- ${x}`).join("\n")}`);
  p.push("Please reply in writing within 30 days. Any payment we make in the meantime is made under protest, and we reserve all rights under the lease and applicable law.");
  p.push(`Sincerely,\n\n\n${f(lease.tenantName, "Tenant name")}`);
  return p.join("\n\n");
}

/** Moves the date line of an edited letter; null when the letter has no line with just that date. */
export function redate(text: string, from: string, to: string): string | null {
  const lines = text.split("\n");
  const at = isDate(from) ? lines.findIndex((l) => l.trim() === formatDate(from)) : -1;
  return at < 0 ? null : lines.map((l, i) => (i === at ? formatDate(to) : l)).join("\n");
}

export const withDate = (text: string, today: string) => text.split(DATE_MARK).join(formatDate(today));

import { dateOrder, decimalMark, isTotalLabel, nightsBetween, normId, normalizeStatus, parseAmount, type DateOrder, type Status, type StatusOverrides } from "./parse";

export type Category = "matched" | "suspect" | "notInPms" | "notOnInvoice";
export type Reason = "duplicate" | "cancelled" | "noshow" | "stay" | "base" | "rate";

export const REASON_LABEL: Record<Reason, string> = {
  duplicate: "duplicate charge",
  cancelled: "cancelled",
  noshow: "no-show",
  stay: "stay mismatch",
  base: "base above PMS",
  rate: "rate mismatch",
};

export const CATEGORY_LABEL: Record<Category, string> = {
  matched: "Matched",
  suspect: "Suspect",
  notInPms: "Not in PMS",
  notOnInvoice: "Not on invoice",
};

/** `lines`: how many invoice rows were added up. */
export type InvoiceLine = { id: string; nights: number | null; amount: number | null; commission: number | null; lines?: number };
export type PmsLine = { id: string; nights: number | null; amount: number | null; status: Status; fee: number | null; rooms?: number; stayedRooms?: number };

export type ResultRow = {
  key: string;
  id: string;
  category: Category;
  reasons: Reason[];
  invoice?: InvoiceLine;
  pms?: PmsLine;
  expected: number | null; // expected commission
  charged: number | null; // commission on the invoice
  overpaid: number; // max(0, charged - expected)
  belowRate: boolean; // matched, but charged less than the contract rate: worth knowing, nothing to dispute
};

const round2 = (n: number) => Math.round(n * 100) / 100;

type Rec = Record<string, string>;

/** Nights are small, so "2.000" is 2 and never two thousand. */
const nightsColumn = (r: Rec) => parseAmount(r.nights, "any");
const nightsOf = (r: Rec, order: DateOrder | null) => nightsColumn(r) ?? nightsBetween(r.checkIn, r.checkOut, order);
const moneyMark = (rs: Rec[]) => decimalMark(rs.flatMap((r) => [r.amount, r.commission, r.fee]));
const hasId = (r: Rec) => !!normId(r.id ?? "") && !isTotalLabel(r.id);

/** Day/month order of a file's dates: the user's choice, or what the whole file shows. */
function fileDates(rs: Rec[], choice: DateOrder | null) {
  const d = dateOrder(rs.flatMap((r) => [r.checkIn, r.checkOut]));
  return choice ? { ...d, order: choice, ambiguous: null } : d;
}

/**
 * Some invoices print every commission as a deduction ("-150"). When more reservations are charged with a minus than
 * without one, the sign is turned around for the whole file. Rows with a negative amount and reservations with both
 * signs contain a credit, so they say nothing about the file.
 */
function normalizeSigns(lines: InvoiceLine[]): { lines: InvoiceLine[]; flipped: boolean } {
  const signs = new Map<string, Set<number>>();
  for (const l of lines) {
    if (!l.commission || (l.amount ?? 0) < 0) continue;
    const k = normId(l.id);
    signs.set(k, (signs.get(k) ?? new Set()).add(Math.sign(l.commission)));
  }
  let balance = 0;
  for (const s of signs.values()) if (s.size === 1) balance += [...s][0];
  if (balance >= 0) return { lines, flipped: false };
  return {
    flipped: true,
    lines: lines.map((l) => (l.commission ? { ...l, commission: (l.amount ?? 0) < 0 ? -Math.abs(l.commission) : -l.commission } : l)),
  };
}

function readInvoice(rs: Rec[], choice: DateOrder | null) {
  const { mark } = moneyMark(rs);
  const used = rs.filter(hasId);
  const { order } = fileDates(used, choice);
  return normalizeSigns(used.map((r) => (
    { id: r.id.trim(), nights: nightsOf(r, order), amount: parseAmount(r.amount, mark), commission: parseAmount(r.commission, mark) })));
}

/**
 * Reads all rows of a file. The decimal mark, the date order and the sign of commissions are taken from the whole
 * file; total rows and rows without a number are skipped.
 */
export const toInvoiceLines = (rs: Rec[], choice: DateOrder | null = null): InvoiceLine[] => readInvoice(rs, choice).lines;

export function toPmsLines(rs: Rec[], overrides: StatusOverrides = {}, choice: DateOrder | null = null): PmsLine[] {
  const { mark } = moneyMark(rs);
  const used = rs.filter(hasId);
  const { order } = fileDates(used, choice);
  return used.map((r) => (
    { id: r.id.trim(), nights: nightsOf(r, order), amount: parseAmount(r.amount, mark), status: normalizeStatus(r.status, overrides), fee: parseAmount(r.fee, mark) }));
}

/** What the user should know about how a file was read. */
export function readingNotes(rs: Rec[], choice: DateOrder | null = null) {
  const used = rs.filter(hasId);
  const dates = fileDates(used, choice);
  // Dates do not matter where the file gives the number of nights itself.
  if (used.every((r) => nightsColumn(r) != null)) { dates.ambiguous = null; dates.numeric = false; }
  const { lines, flipped } = readInvoice(rs, choice);
  return {
    skipped: rs.length - used.length,
    noNights: used.filter((r) => nightsOf(r, dates.order) == null).length,
    ambiguous: moneyMark(rs).ambiguous,
    dates,
    commission: { flipped, credits: lines.filter((l) => (l.commission ?? 0) < 0).length },
  };
}

const sum = (xs: (number | null)[]): number | null => {
  const n = xs.filter((x): x is number => x != null);
  return n.length ? n.reduce((a, b) => a + b, 0) : null;
};

/**
 * Combines PMS rows that share a reservation number (one row per room in many PMS exports).
 * If any room stayed, the group is "active": revenue = rooms that stayed + fees collected on cancelled/no-show rooms.
 * Otherwise it is "noshow" (if any room was a no-show) or "cancelled", with the fees added up.
 */
export function mergePms(lines: PmsLine[]): PmsLine {
  if (lines.length === 1) return lines[0];
  const stayed = lines.filter((l) => l.status === "active");
  const gone = lines.filter((l) => l.status !== "active");
  const fee = sum(gone.map((l) => l.fee));
  if (stayed.length) {
    const amount = sum(stayed.map((l) => l.amount));
    return { id: lines[0].id, status: "active", rooms: lines.length, stayedRooms: stayed.length, nights: sum(stayed.map((l) => l.nights)), fee,
      amount: amount == null ? null : amount + (fee ?? 0) };
  }
  return { id: lines[0].id, status: gone.some((l) => l.status === "noshow") ? "noshow" : "cancelled", rooms: lines.length,
    nights: sum(lines.map((l) => l.nights)), amount: sum(lines.map((l) => l.amount)), fee };
}

type InvoiceGroup = { line: InvoiceLine; duplicateAmount: number; duplicateCommission: number; credited: boolean };

/**
 * Adds up invoice rows that share a reservation number: one row per room, a stay split in two, or a later credit.
 * Identical charges are duplicates only when there are more of them than PMS rows and the total is still not below
 * the PMS amount without them.
 */
export function mergeInvoice(all: InvoiceLine[], p: PmsLine | undefined): InvoiceGroup {
  // Some statements print a credit as a positive amount with a negative commission.
  const lines = all.map((l) => ((l.commission ?? 0) < 0 && (l.amount ?? 0) > 0 ? { ...l, amount: -l.amount! } : l));
  const isCredit = (l: InvoiceLine) => (l.commission ?? 0) < 0 || (l.amount ?? 0) < 0;
  const credited = lines.length > 1 && lines.some(isCredit);
  const none = { duplicateAmount: 0, duplicateCommission: 0, credited };
  if (all.length === 1) return { line: all[0], ...none };
  const charges = lines.filter((l) => !isCredit(l));
  const total = sum(lines.map((l) => l.amount));

  // With more invoice rows than rooms in the PMS, each row may already show the nights of the whole stay.
  const nights = charges.map((l) => l.nights).filter((n): n is number => n != null);
  const added = sum(nights);
  const perRow = p?.nights != null && added != null && added > p.nights && charges.length > (p.stayedRooms ?? p.rooms ?? 1);
  const group: InvoiceGroup = {
    line: { id: all[0].id, lines: all.length, nights: perRow ? Math.max(...nights) : added, amount: total, commission: sum(lines.map((l) => l.commission)) },
    ...none,
  };
  if (!p) return group;

  const seen = new Set<string>();
  let left = charges.length;
  for (const l of charges) {
    const k = `${l.amount}|${l.commission}|${l.nights}`;
    if (!seen.has(k)) { seen.add(k); continue; }
    if (left <= (p.rooms ?? 1) || !((l.commission ?? 0) > 0)) continue;
    if (total != null && l.amount != null && p.amount != null && total - group.duplicateAmount - l.amount < p.amount - 0.01) continue;
    group.duplicateAmount += l.amount ?? 0;
    group.duplicateCommission += l.commission ?? 0;
    left--;
  }
  return group;
}

/**
 * Matches invoice lines to PMS lines by reservation number and flags suspicious commission.
 * contractRate is a percentage (e.g. 15). When it is not given, the invoice's own effective rate is used
 * to compute the expected commission.
 */
export function reconcile(invoice: InvoiceLine[], pms: PmsLine[], contractRate: number | null): ResultRow[] {
  const groups = new Map<string, { first: number; lines: PmsLine[] }>();
  pms.forEach((p, i) => {
    if (!p.id) return;
    const g = groups.get(normId(p.id));
    if (g) g.lines.push(p); else groups.set(normId(p.id), { first: i, lines: [p] });
  });
  const pmsById = new Map<string, PmsLine>();
  for (const [k, g] of groups) pmsById.set(k, mergePms(g.lines));
  const invoiced = new Map<string, { first: number; lines: InvoiceLine[] }>();
  invoice.forEach((l, i) => {
    if (!l.id) return;
    const g = invoiced.get(normId(l.id));
    if (g) g.lines.push(l); else invoiced.set(normId(l.id), { first: i, lines: [l] });
  });
  const out: ResultRow[] = [];
  const rate = contractRate != null && contractRate > 0 ? contractRate / 100 : null;

  for (const [k, g] of invoiced) {
    const p = pmsById.get(k);
    const { line: inv, duplicateAmount, duplicateCommission, credited } = mergeInvoice(g.lines, p);
    const charged = inv.commission;
    const base = { key: `inv-${g.first}`, id: inv.id, invoice: inv, charged };
    if (!p) {
      out.push(finish({ ...base, category: "notInPms", reasons: [], expected: null }));
      continue;
    }
    const effRate = rate ?? (inv.amount && charged != null && inv.amount > 0 ? charged / inv.amount : null);
    const reasons: Reason[] = [];
    let expected: number | null;
    if (p.status !== "active" && (charged ?? 0) > 0) {
      reasons.push(p.status);
      const fee = p.fee ?? 0;
      expected = effRate != null ? fee * effRate : fee > 0 ? null : 0;
    } else if (p.status !== "active") {
      expected = 0; // cancelled / no-show with no commission charged
    } else {
      const amount = inv.amount == null ? null : inv.amount - duplicateAmount;
      if (duplicateCommission > 0) reasons.push("duplicate");
      if (inv.nights != null && p.nights != null && inv.nights > p.nights) reasons.push("stay");
      if (amount != null && p.amount != null && amount > p.amount + 0.01) reasons.push("base");
      // Only a rate above the contract is a problem for the property (Y4).
      if (rate != null && inv.amount && inv.amount > 0 && charged != null && charged / inv.amount - rate > 0.0005) reasons.push("rate");
      const fairBase = amount != null && p.amount != null ? Math.min(amount, p.amount) : (p.amount ?? amount);
      expected = effRate != null && fairBase != null ? fairBase * effRate : charged == null ? null : charged - duplicateCommission;
      // The agency has already credited the difference: nothing left to dispute.
      if (credited && expected != null && (charged ?? 0) - expected < 0.01) reasons.length = 0;
    }
    const belowRate = !reasons.length && p.status === "active" && rate != null && !!inv.amount && inv.amount > 0 && charged != null && charged >= 0
      && rate - charged / inv.amount > 0.0005 && expected != null && expected - charged > 0.015;
    out.push(finish({ ...base, pms: p, category: reasons.length ? "suspect" : "matched", reasons, expected, belowRate }));
  }

  for (const [k, g] of groups) {
    if (invoiced.has(k)) continue;
    const p = pmsById.get(k)!;
    out.push(finish({ key: `pms-${g.first}`, id: p.id, pms: p, category: "notOnInvoice", reasons: [], expected: null, charged: null }));
  }
  return out;
}

function finish(r: Omit<ResultRow, "overpaid" | "belowRate"> & { belowRate?: boolean }): ResultRow {
  const expected = r.expected == null ? null : round2(r.expected);
  const overpaid = r.category === "suspect" && r.charged != null && expected != null ? round2(Math.max(0, r.charged - expected)) : 0;
  return { ...r, expected, overpaid, belowRate: r.belowRate ?? false };
}

export function summarize(rows: ResultRow[]): Record<Category, number> {
  const s: Record<Category, number> = { matched: 0, suspect: 0, notInPms: 0, notOnInvoice: 0 };
  for (const r of rows) s[r.category]++;
  return s;
}

export function reasonText(r: ResultRow): string {
  return r.reasons.map((x) => REASON_LABEL[x]).join(", ");
}

export function totalOverpaid(rows: ResultRow[]): number {
  return round2(rows.reduce((a, r) => a + r.overpaid, 0));
}

export function disputeRows(rows: ResultRow[]): (string | number)[][] {
  return [
    ["Reservation number", "Reason", "Expected commission", "Charged commission"],
    ...rows.map((r) => [r.id, reasonText(r), r.expected?.toFixed(2) ?? "", (r.charged ?? 0).toFixed(2)]),
  ];
}

export type DisputeMeta = { invoiceRef?: string; property?: string };

export function disputeText(rows: ResultRow[], currency = "", meta: DisputeMeta = {}): string {
  const ref = meta.invoiceRef?.trim();
  const property = meta.property?.trim();
  const c = currency ? `${currency} ` : "";
  // Only lines with an overpaid amount ask for a credit; the rest are listed separately (Y1).
  const claims = rows.filter((r) => r.overpaid > 0);
  const info = rows.filter((r) => r.overpaid <= 0);
  const line = (r: ResultRow) => `- Reservation ${r.id}: ${reasonText(r)}. Charged ${c}${(r.charged ?? 0).toFixed(2)}${r.invoice?.lines ? ` (${r.invoice.lines} invoice lines)` : ""}`;
  const claimLines = claims.map((r) => `${line(r)}, expected ${c}${(r.expected ?? 0).toFixed(2)} (difference ${c}${r.overpaid.toFixed(2)}).`);
  const infoLines = info.map((r) => `${line(r)}.`);
  return [
    "Hello,",
    "",
    `While checking ${ref ? `commission invoice ${ref}` : "the latest commission invoice"} against our reservation records${property ? ` for ${property}` : ""}, we found the following lines that look incorrect. ${claims.length ? "Please review and issue a credit for the difference" : "Please check them against your records"}:`,
    "",
    ...(claims.length ? [...claimLines, "", `Total requested: ${c}${totalOverpaid(claims).toFixed(2)}`] : infoLines),
    ...(claims.length && info.length
      ? ["", "These lines also differ from our records. Please check them; no credit amount is included for them above:", "", ...infoLines] : []),
    "",
    "Thank you.",
    ...(property ? [property] : []),
  ].join("\n");
}

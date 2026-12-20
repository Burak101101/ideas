import { nightsBetween, normalizeStatus, parseAmount, type Status } from "./parse";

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

export type InvoiceLine = { id: string; nights: number | null; amount: number | null; commission: number | null };
export type PmsLine = { id: string; nights: number | null; amount: number | null; status: Status; fee: number | null };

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
};

const round2 = (n: number) => Math.round(n * 100) / 100;
const normId = (s: string) => s.trim().replace(/^#/, "").replace(/\s+/g, "").toUpperCase();

export function toInvoiceLine(r: Record<string, string>): InvoiceLine {
  const nights = r.nights ? parseAmount(r.nights) : nightsBetween(r.checkIn, r.checkOut);
  return { id: r.id?.trim() ?? "", nights, amount: parseAmount(r.amount), commission: parseAmount(r.commission) };
}

export function toPmsLine(r: Record<string, string>): PmsLine {
  const nights = r.nights ? parseAmount(r.nights) : nightsBetween(r.checkIn, r.checkOut);
  return { id: r.id?.trim() ?? "", nights, amount: parseAmount(r.amount), status: normalizeStatus(r.status), fee: parseAmount(r.fee) };
}

/**
 * Matches invoice lines to PMS lines by reservation number and flags suspicious commission.
 * contractRate is a percentage (e.g. 15). When it is not given, the invoice's own effective rate is used
 * to compute the expected commission.
 */
export function reconcile(invoice: InvoiceLine[], pms: PmsLine[], contractRate: number | null): ResultRow[] {
  const pmsById = new Map<string, PmsLine>();
  for (const p of pms) if (p.id && !pmsById.has(normId(p.id))) pmsById.set(normId(p.id), p);
  const seen = new Set<string>();
  const onInvoice = new Set<string>();
  const out: ResultRow[] = [];
  const rate = contractRate != null && contractRate > 0 ? contractRate / 100 : null;

  invoice.forEach((inv, i) => {
    if (!inv.id) return;
    const k = normId(inv.id);
    onInvoice.add(k);
    const charged = inv.commission;
    const p = pmsById.get(k);
    const base = { key: `inv-${i}`, id: inv.id, invoice: inv, charged };
    if (seen.has(k)) {
      out.push(finish({ ...base, pms: p, category: "suspect", reasons: ["duplicate"], expected: 0 }));
      return;
    }
    seen.add(k);
    if (!p) {
      out.push(finish({ ...base, category: "notInPms", reasons: [], expected: null }));
      return;
    }
    const effRate = rate ?? (inv.amount && inv.commission != null && inv.amount > 0 ? inv.commission / inv.amount : null);
    const reasons: Reason[] = [];
    let expected: number | null;
    if (p.status !== "active" && (charged ?? 0) > 0) {
      reasons.push(p.status);
      const fee = p.fee ?? 0;
      expected = effRate != null ? fee * effRate : fee > 0 ? null : 0;
    } else if (p.status !== "active") {
      expected = 0; // cancelled / no-show with no commission charged
    } else {
      if (inv.nights != null && p.nights != null && inv.nights > p.nights) reasons.push("stay");
      if (inv.amount != null && p.amount != null && inv.amount > p.amount + 0.01) reasons.push("base");
      if (rate != null && inv.amount && inv.amount > 0 && charged != null && Math.abs(charged / inv.amount - rate) > 0.0005) reasons.push("rate");
      const fairBase = inv.amount != null && p.amount != null ? Math.min(inv.amount, p.amount) : (p.amount ?? inv.amount);
      expected = effRate != null && fairBase != null ? fairBase * effRate : charged;
    }
    out.push(finish({ ...base, pms: p, category: reasons.length ? "suspect" : "matched", reasons, expected }));
  });

  pms.forEach((p, i) => {
    if (!p.id || onInvoice.has(normId(p.id))) return;
    if (pmsById.get(normId(p.id)) !== p) return; // duplicate PMS rows show once
    out.push(finish({ key: `pms-${i}`, id: p.id, pms: p, category: "notOnInvoice", reasons: [], expected: null, charged: null }));
  });
  return out;
}

function finish(r: Omit<ResultRow, "overpaid">): ResultRow {
  const expected = r.expected == null ? null : round2(r.expected);
  const overpaid = r.category === "suspect" && r.charged != null && expected != null ? round2(Math.max(0, r.charged - expected)) : 0;
  return { ...r, expected, overpaid };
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
    ...rows.map((r) => [r.id, reasonText(r), (r.expected ?? 0).toFixed(2), (r.charged ?? 0).toFixed(2)]),
  ];
}

export function disputeText(rows: ResultRow[], currency = ""): string {
  const c = currency ? `${currency} ` : "";
  const lines = rows.map((r) =>
    `- Reservation ${r.id}: ${reasonText(r)}. Charged ${c}${(r.charged ?? 0).toFixed(2)}, expected ${c}${(r.expected ?? 0).toFixed(2)} (difference ${c}${r.overpaid.toFixed(2)}).`);
  return [
    "Hello,",
    "",
    "While checking the latest commission invoice against our reservation records, we found the following lines that look incorrect. Please review and issue a credit for the difference:",
    "",
    ...lines,
    "",
    `Total requested: ${c}${totalOverpaid(rows).toFixed(2)}`,
    "",
    "Thank you.",
  ].join("\n");
}

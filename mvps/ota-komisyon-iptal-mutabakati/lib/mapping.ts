import type { Table } from "./csv";
import { isTotalLabel, normId } from "./parse";

export type Role = "invoice" | "pms";

/** A hint is a pattern and a score; the best-scoring (field, column) pairs are assigned first. */
export type Hint = [RegExp, number];
export type FieldDef = { key: string; label: string; required: boolean; hints: Hint[] };

const ID_STRONG: Hint = [/^(reservation|booking|confirmation|res\.?)\s*(ref(erence)?|no\.?|nr\.?|number|id|code|#)?$|^rezervasyon(\s*(no|numaras[ıi]|kodu?))?$/i, 10];
const ID_WEAK: Hint = [/\b(reservation|booking|confirmation)\b|rezervasyon|^id$/i, 5];
const CHECKIN: Hint = [/check.?in|arrival|giri[sş]|^from$/i, 8];
const CHECKOUT: Hint = [/check.?out|departure|[cç][iı]k[iı][sş]|^to$/i, 8];

// An amount before changes is used only when there is no better column.
const FINAL_AMOUNT: Hint = [/^(?!.*(commission|komisyon)).*\b(final|revised|adjusted|son|nihai)\b.*(amount|revenue|price|total|tutar)/i, 7];
const ANY_AMOUNT: Hint = [/^(?!.*\b(original|initial|ilk)\b).*(amount|revenue|price|total|base|tutar|gelir)/i, 5];
const ORIGINAL_AMOUNT: Hint = [/\b(original|initial|ilk)\b.*(amount|revenue|price|total|tutar)/i, 3];

export const FIELDS: Record<Role, FieldDef[]> = {
  invoice: [
    { key: "id", label: "Reservation number", required: true, hints: [ID_STRONG, ID_WEAK] },
    { key: "checkIn", label: "Check-in date", required: false, hints: [CHECKIN] },
    { key: "checkOut", label: "Check-out date", required: false, hints: [CHECKOUT] },
    { key: "nights", label: "Nights", required: false, hints: [[/nights?|gece/i, 8]] },
    { key: "amount", label: "Commissionable amount", required: true, hints: [
      [/commissionable|komisyon\s*(taban|matrah|esas)/i, 10],
      FINAL_AMOUNT, ANY_AMOUNT, ORIGINAL_AMOUNT,
    ] },
    { key: "commission", label: "Commission charged", required: true, hints: [
      [/^(?!.*%)(commission|komisyon)(\s*(charged|amount|total|due|tutar[ıi]|\(.*\)))?$/i, 10],
      [/^(?!.*(%|\brate\b|percent|\boran|y[üu]zde)).*(commission(?!able)|komisyon(?!\s*(taban|matrah|esas)))/i, 7],
      [/\bfee\b/i, 3],
    ] },
  ],
  pms: [
    { key: "id", label: "Reservation number", required: true, hints: [
      ID_STRONG, ID_WEAK,
      // The agency's own number is the one printed on the commission invoice.
      [/\b(channel|ota|kanal)\s*(booking|reservation|confirmation|ref|rezervasyon)/i, 12],
      [/\b(channel|ota|kanal)\s*(ref(erence)?|no|nr|number|id|booking|code|rezervasyon)/i, 6],
    ] },
    { key: "checkIn", label: "Check-in date", required: false, hints: [CHECKIN] },
    { key: "checkOut", label: "Check-out date", required: false, hints: [CHECKOUT] },
    { key: "nights", label: "Nights", required: false, hints: [[/nights?|gece/i, 8]] },
    { key: "amount", label: "Room revenue", required: true, hints: [
      [/room\s*(revenue|amount|total)|oda\s*(tutar|geliri?|bedeli)|accommodation/i, 10],
      FINAL_AMOUNT, ANY_AMOUNT, ORIGINAL_AMOUNT,
    ] },
    { key: "status", label: "Status", required: true, hints: [[/status|state|durum/i, 8]] },
    { key: "fee", label: "Cancellation / no-show fee collected", required: false, hints: [
      [/penalty|cancell?ation.?(fee|charge)|no.?show.?(fee|charge)|ceza/i, 10],
      [/\bfee\b|charged/i, 4],
    ] },
  ],
};

export type Mapping = Record<string, string>; // field key -> header name ("" = not mapped)

function score(f: FieldDef, header: string): number {
  let best = 0;
  for (const [re, s] of f.hints) if (s > best && re.test(header.trim())) best = s;
  return best;
}

/** Guesses a mapping from header names. Highest-scoring pairs win; each column and field is used at most once. */
export function guessMapping(role: Role, headers: string[]): Mapping {
  const fields = FIELDS[role];
  const pairs: { f: number; h: number; s: number }[] = [];
  fields.forEach((f, fi) => headers.forEach((h, hi) => { const s = score(f, h); if (s > 0) pairs.push({ f: fi, h: hi, s }); }));
  pairs.sort((a, b) => b.s - a.s || a.h - b.h || a.f - b.f);
  const m: Mapping = Object.fromEntries(fields.map((f) => [f.key, ""]));
  const usedH = new Set<number>();
  const usedF = new Set<number>();
  for (const p of pairs) {
    if (usedH.has(p.h) || usedF.has(p.f)) continue;
    m[fields[p.f].key] = headers[p.h];
    usedH.add(p.h); usedF.add(p.f);
  }
  return m;
}

/** Columns chosen for more than one field: [column, field labels]. */
export function duplicateColumns(role: Role, m: Mapping): [string, string[]][] {
  const by = new Map<string, string[]>();
  for (const f of FIELDS[role]) {
    const h = m[f.key];
    if (h) by.set(h, [...(by.get(h) ?? []), f.label]);
  }
  return [...by.entries()].filter(([, l]) => l.length > 1);
}

export function missingRequired(role: Role, m: Mapping): string[] {
  return FIELDS[role].filter((f) => f.required && !m[f.key]).map((f) => f.label);
}

/**
 * Finds the header among the first rows: reports often start with a title or period line. `known` recognises headers
 * the user has mapped before. The first row is kept unless a later one clearly looks more like a header.
 */
export function findHeaderRow(role: Role, records: string[][], known: (headers: string[]) => boolean = () => false): number {
  const total = FIELDS[role].filter((f) => f.required).length;
  let best = 0, most = 0;
  records.slice(0, 20).forEach((r, i) => {
    const s = known(r) ? total + 1 : total - missingRequired(role, guessMapping(role, r)).length;
    if (s > most && (i === 0 || s >= 2)) { most = s; best = i; }
  });
  return best;
}

export type Side = { table: Table; mapping: Mapping };
export type IdChoice = { invoice: string; pms: string; matched: number; total: number };

function idSet(t: Table, header: string): Set<string> {
  const i = header ? t.headers.indexOf(header) : -1;
  return new Set(i < 0 ? [] : t.rows.map((r) => r[i] ?? "").filter((v) => !isTotalLabel(v)).map(normId).filter(Boolean));
}

function overlap(a: Set<string>, b: Set<string>) {
  let matched = 0;
  for (const x of a) if (b.has(x)) matched++;
  return { matched, total: a.size };
}

/** How many distinct reservation numbers on the invoice are found in the PMS column. */
export function idOverlap(invoice: Table, invoiceId: string, pms: Table, pmsId: string) {
  return overlap(idSet(invoice, invoiceId), idSet(pms, pmsId));
}

/**
 * Looks for the pair of reservation number columns with the most numbers in common. Returns null when the current
 * pair is already as good. Columns used for other fields are skipped; `keep` pins a side to its current column.
 */
export function bestIdColumns(invoice: Side, pms: Side, keep: Partial<Record<Role, boolean>> = {}): IdChoice | null {
  const candidates = (role: Role, s: Side) => {
    if (keep[role]) return [s.mapping.id];
    const used = new Set(Object.entries(s.mapping).filter(([k]) => k !== "id").map(([, h]) => h));
    const idField = FIELDS[role][0];
    // On the invoice only columns that look like a reservation number are tried; PMS exports name theirs more freely.
    return s.table.headers.filter((h) => h && (h === s.mapping.id || (!used.has(h) && (role === "pms" || score(idField, h) > 0))));
  };
  const pmsSets = candidates("pms", pms).map((h) => [h, idSet(pms.table, h)] as const);
  let most = idOverlap(invoice.table, invoice.mapping.id, pms.table, pms.mapping.id).matched;
  let best: IdChoice | null = null;
  for (const i of candidates("invoice", invoice)) {
    const ids = idSet(invoice.table, i);
    for (const [p, set] of pmsSets) {
      const o = overlap(ids, set);
      if (o.matched > most) { most = o.matched; best = { invoice: i, pms: p, ...o }; }
    }
  }
  return best;
}

export function signature(headers: string[]): string {
  return headers.map((h) => h.toLowerCase()).join("|");
}

const KEY = (role: Role, headers: string[]) => `ota-recon:mapping:${role}:${signature(headers)}`;

/** The columns the user chose by hand for a file with these headers; fields left to the guess are absent. */
export function loadMapping(role: Role, headers: string[]): Mapping | null {
  try {
    const raw = localStorage.getItem(KEY(role, headers));
    if (!raw) return null;
    const m = JSON.parse(raw) as Mapping;
    // Ignore saved columns that no longer exist.
    for (const k of Object.keys(m)) if (m[k] && !headers.includes(m[k])) delete m[k];
    return m;
  } catch {
    return null;
  }
}

export function saveMapping(role: Role, headers: string[], m: Mapping) {
  try { localStorage.setItem(KEY(role, headers), JSON.stringify(m)); } catch { /* storage unavailable */ }
}

/** Turns table rows into records keyed by field, using the mapping. */
export function applyMapping(headers: string[], rows: string[][], m: Mapping): Record<string, string>[] {
  const idx: Record<string, number> = {};
  for (const [k, h] of Object.entries(m)) idx[k] = h ? headers.indexOf(h) : -1;
  return rows.map((r) => {
    const o: Record<string, string> = {};
    for (const [k, i] of Object.entries(idx)) o[k] = i >= 0 ? (r[i] ?? "") : "";
    return o;
  });
}

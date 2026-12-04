import { isIsoDate, iso } from "./dates";
import { EU_COUNTRIES } from "./rules";
import type { OrderLine, Product } from "./types";

function detectDelimiter(firstLine: string) {
  const counts = [",", ";", "\t"].map((d) => [d, firstLine.split(d).length] as const);
  return counts.sort((a, b) => b[1] - a[1])[0][0];
}

/** Parse CSV text into rows of cells. Blank lines are skipped; each row keeps its 1-based file line number in `lineNos`. */
export function parseCsvWithLines(text: string): { rows: string[][]; lineNos: number[] } {
  const src = text.replace(/^﻿/, "");
  const delim = detectDelimiter(src.split(/\r?\n/, 1)[0] ?? "");
  const rows: string[][] = [];
  const lineNos: number[] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  let line = 1;
  let rowStart = 1;
  const endRow = () => {
    row.push(cell);
    if (row.some((c) => c.trim() !== "")) {
      rows.push(row);
      lineNos.push(rowStart);
    }
    row = [];
    cell = "";
  };
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else { if (ch === "\n") line++; cell += ch; }
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      endRow();
      line++;
      rowStart = line;
    } else cell += ch;
  }
  if (cell !== "" || row.length) endRow();
  return { rows, lineNos };
}

export const parseCsv = (text: string) => parseCsvWithLines(text).rows;

const NAME_TO_CODE: Record<string, string> = Object.fromEntries(
  Object.entries(EU_COUNTRIES).map(([code, name]) => [name.toLowerCase(), code]),
);
Object.assign(NAME_TO_CODE, { deutschland: "DE", españa: "ES", espana: "ES", italia: "IT", "czech republic": "CZ", holland: "NL", "the netherlands": "NL", österreich: "AT", belgique: "BE", belgië: "BE" });

/** Greece uses "EL" in EU documents (VAT, Eurostat) instead of ISO "GR". */
const CODE_ALIASES: Record<string, string> = { EL: "GR" };

const NON_EU_CODES = new Set(
  "AD AL AU BA BR CA CH CN FO GB GG GI IL IM IN IS JE JP KR LI MC MD ME MK MX NO NZ RS RU SG SM TR UA UK US VA XK ZA".split(" "),
);
const NON_EU_NAMES = new Set([
  "united kingdom", "great britain", "england", "scotland", "wales", "northern ireland", "united states", "united states of america", "usa",
  "switzerland", "schweiz", "suisse", "norway", "norge", "iceland", "liechtenstein", "canada", "australia", "turkey", "türkiye", "japan", "china",
  "ukraine", "serbia", "andorra", "monaco", "san marino",
]);

/** EU country code for a cell (ISO code, EL, or English/local name), or null. */
export function normalizeCountry(raw: string): string | null {
  const v = raw.trim();
  if (/^[A-Za-z]{2}$/.test(v)) {
    const c = CODE_ALIASES[v.toUpperCase()] ?? v.toUpperCase();
    return c in EU_COUNTRIES ? c : null;
  }
  return NAME_TO_CODE[v.toLowerCase()] ?? null;
}

/** True when the cell names a real country that is outside the EU (so the row is valid but not counted). */
export function isKnownNonEu(raw: string): boolean {
  const v = raw.trim();
  return NON_EU_CODES.has(v.toUpperCase()) || NON_EU_NAMES.has(v.toLowerCase());
}

/** Order date as YYYY-MM-DD. Accepts ISO-like (2026-11-03, 2026-11-03T…, 2026/11/03) and D.M.YYYY; rejects ambiguous D/M/Y. */
export function parseOrderDate(raw: string): string | null {
  const v = raw.trim();
  let m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:$|[ T])/.exec(v);
  let y: number, mo: number, d: number;
  if (m) [y, mo, d] = [+m[1], +m[2], +m[3]];
  else if ((m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:$|[ ,])/.exec(v))) [y, mo, d] = [+m[3], +m[2], +m[1]];
  else return null;
  const s = iso(y, mo, d);
  return isIsoDate(s) ? s : null;
}

export const COLUMN_ROLES = ["country", "product", "quantity", "order", "date"] as const;
export type ColumnRole = (typeof COLUMN_ROLES)[number];
/** Index of the header cell used for each role; -1 = not present. */
export type Columns = Record<ColumnRole, number>;

const norm = (h: string) => h.toLowerCase().replace(/[_\-.:/]+/g, " ").replace(/\s+/g, " ").trim();
const has = (h: string, re: RegExp) => re.test(h);

/** Score how well a header fits a role. 0 = not a candidate. Higher wins. */
const SCORERS: Record<ColumnRole, (h: string) => number> = {
  country(h) {
    if (!has(h, /country|\bland\b|\bpays\b|pa[ií]s|paese|destination|\bstaat\b/)) return 0;
    if (has(h, /origin|herkunft|manufactur|vendor|seller|tax|currency/)) return 0;
    let s = 10;
    if (has(h, /ship|deliver|destination|recipient|livraison|liefer|envio|envío|spedizion|consign/)) s += 5;
    if (has(h, /bill|invoice|factur|rechnung|payment/)) s -= 6;
    if (has(h, /code|iso/)) s += 1;
    return s;
  },
  product(h) {
    if (has(h, /price|amount|qty|quantity|total|tax|discount|vendor|status|weight|\btype\b|\bid\b|requires|taxable|fulfil|compare|properties|grams/)) return 0;
    if (has(h, /lineitem name|line item name|item name|product name|product title|item title|artikelname|nom du produit/)) return 12;
    if (has(h, /\bsku\b|article number|artikelnummer/)) return 8;
    if (has(h, /\b(product|produkt|produit|producto|prodotto|item|article|artikel|title|lineitem|line item)\b/)) return 7;
    if (h === "name") return 2;
    return 0;
  },
  quantity(h) {
    if (has(h, /price|amount|discount|total|refund/)) return 0;
    if (has(h, /\b(qty|quantity|quantité|quantite|quantità|quantita|cantidad|menge|anzahl|units|pcs|pieces)\b/)) return 10;
    if (has(h, /\bcount\b/)) return 5;
    return 0;
  },
  order(h) {
    if (has(h, /\border(s)?\b|bestell|commande|pedido|ordine/)) {
      if (has(h, /date|time|total|status|amount|price|note|tag|currency|email|line|item/)) return 0;
      return has(h, /\b(id|number|no|nr|#|ref|reference)\b/) || h === "order" ? 10 : 8;
    }
    if (h === "name" || h === "#" || h === "order#") return 5;
    if (h === "id") return 3;
    return 0;
  },
  date(h) {
    if (!has(h, /\b(date|datum|fecha|data|created|placed|purchased)\b/)) return 0;
    let s = 6;
    if (has(h, /created|order|purchase|placed|bestell|commande|sale/)) s += 4;
    if (has(h, /ship|deliver|paid|fulfil|cancel|refund|update|due|birth/)) s -= 4;
    return Math.max(s, 1);
  },
};

/** Pick one header per role. Roles are assigned in priority order; a header is never used twice. */
export function detectColumns(header: string[]): Columns {
  const h = header.map(norm);
  const used = new Set<number>();
  const out = {} as Columns;
  for (const role of ["country", "quantity", "product", "date", "order"] as const) {
    let best = -1, bestScore = 0;
    h.forEach((cell, i) => {
      if (used.has(i)) return;
      const s = SCORERS[role](cell);
      if (s > bestScore) { best = i; bestScore = s; }
    });
    out[role] = best;
    if (best >= 0) used.add(best);
  }
  return out;
}

export type OrderParse = {
  lines: OrderLine[];
  errors: { line: number; message: string }[];
  fatal: string | null;
  header: string[];
  columns: Columns;
  /** Rows shipped to a real non-EU country (listed in errors too, but counted separately). */
  outsideEu: number;
};

const NONE: Columns = { country: -1, product: -1, quantity: -1, order: -1, date: -1 };

export function parseOrders(text: string, products: Product[], override: Partial<Columns> = {}): OrderParse {
  const { rows, lineNos } = parseCsvWithLines(text);
  const header = (rows[0] ?? []).map((h) => h.trim());
  const base = { lines: [], errors: [], header, outsideEu: 0 };
  if (rows.length < 2)
    return { ...base, columns: NONE, fatal: "The file has no data rows. Expected a header row and at least one order row." };
  const columns: Columns = { ...detectColumns(header) };
  for (const role of COLUMN_ROLES) {
    const v = override[role];
    if (v !== undefined) columns[role] = Number.isInteger(v) && v >= 0 && v < header.length ? v : -1;
  }
  const { country: ci, product: pi, quantity: qi, order: oi, date: di } = columns;
  const missing = [ci < 0 && "country", pi < 0 && "product"].filter(Boolean);
  if (missing.length)
    return { ...base, columns, fatal: `Could not find a ${missing.join(" or ")} column. Pick the right columns below, or name them like "country", "product" and (optional) "quantity".` };

  const byKey = new Map<string, string>();
  for (const p of products) {
    if (p.sku.trim()) byKey.set(p.sku.trim().toLowerCase(), p.id);
    byKey.set(p.name.trim().toLowerCase(), p.id);
  }
  // Line-item exports repeat the order id but leave address/date blank on extra items of the same order.
  const orderInfo = new Map<string, { country: string; date: string }>();
  const lines: OrderLine[] = [];
  const errors: OrderParse["errors"] = [];
  let outsideEu = 0;
  rows.slice(1).forEach((r, idx) => {
    const line = lineNos[idx + 1];
    const orderId = oi >= 0 ? (r[oi] ?? "").trim() : "";
    const prev = orderId ? orderInfo.get(orderId) : undefined;
    let rawC = (r[ci] ?? "").trim();
    let rawD = di >= 0 ? (r[di] ?? "").trim() : "";
    if (prev) {
      if (!rawC) rawC = prev.country;
      if (!rawD) rawD = prev.date;
    } else if (orderId) orderInfo.set(orderId, { country: rawC, date: rawD });

    const country = normalizeCountry(rawC);
    if (!country) {
      if (isKnownNonEu(rawC)) {
        outsideEu++;
        return errors.push({ line, message: `"${rawC}" is outside the EU — not counted` });
      }
      return errors.push({ line, message: `Unknown country "${rawC}"` });
    }
    const key = (r[pi] ?? "").trim();
    const productId = byKey.get(key.toLowerCase());
    if (!productId) return errors.push({ line, message: `Unknown product "${key}" — add it under Products first` });
    const rawQ = qi >= 0 ? (r[qi] ?? "").trim() : "";
    const quantity = rawQ === "" ? 1 : Number(rawQ);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1_000_000)
      return errors.push({ line, message: `Quantity "${rawQ}" must be a whole number of at least 1` });
    const date = rawD ? parseOrderDate(rawD) : null;
    lines.push(date ? { country, productId, quantity, date } : { country, productId, quantity });
  });
  return { lines, errors, fatal: null, header, columns, outsideEu };
}

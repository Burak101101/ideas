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
Object.assign(NAME_TO_CODE, { deutschland: "DE", españa: "ES", espana: "ES", italia: "IT", "czech republic": "CZ", holland: "NL" });

export function normalizeCountry(raw: string): string | null {
  const v = raw.trim();
  if (/^[A-Za-z]{2}$/.test(v)) return v.toUpperCase();
  return NAME_TO_CODE[v.toLowerCase()] ?? null;
}

const COUNTRY_HEADERS = /country|land|pays|pa[ií]s|paese/i;
const PRODUCT_HEADERS = /product|item|sku|article|artikel|title|name/i;
const QTY_HEADERS = /qty|quantity|quantit|menge|units|count|pcs/i;

export type OrderParse = { lines: OrderLine[]; errors: { line: number; message: string }[]; fatal: string | null };

export function parseOrders(text: string, products: Product[]): OrderParse {
  const { rows, lineNos } = parseCsvWithLines(text);
  if (rows.length < 2) return { lines: [], errors: [], fatal: "The file has no data rows. Expected a header row and at least one order row." };
  const header = rows[0].map((h) => h.trim());
  const find = (re: RegExp, exclude: number[] = []) => header.findIndex((h, i) => !exclude.includes(i) && re.test(h));
  const ci = find(COUNTRY_HEADERS);
  const qi = find(QTY_HEADERS, [ci]);
  const pi = find(PRODUCT_HEADERS, [ci, qi]);
  const missing = [ci < 0 && "country", pi < 0 && "product"].filter(Boolean);
  if (missing.length)
    return { lines: [], errors: [], fatal: `Could not find a ${missing.join(" or ")} column. Header row must name columns like "country", "product" and (optional) "quantity".` };

  const byKey = new Map<string, string>();
  for (const p of products) {
    if (p.sku.trim()) byKey.set(p.sku.trim().toLowerCase(), p.id);
    byKey.set(p.name.trim().toLowerCase(), p.id);
  }
  const lines: OrderLine[] = [];
  const errors: OrderParse["errors"] = [];
  rows.slice(1).forEach((r, idx) => {
    const line = lineNos[idx + 1];
    const country = normalizeCountry(r[ci] ?? "");
    if (!country) return errors.push({ line, message: `Unknown country "${(r[ci] ?? "").trim()}"` });
    const key = (r[pi] ?? "").trim();
    const productId = byKey.get(key.toLowerCase());
    if (!productId) return errors.push({ line, message: `Unknown product "${key}" — add it under Products first` });
    const rawQ = qi >= 0 ? (r[qi] ?? "").trim() : "";
    const quantity = rawQ === "" ? 1 : Number(rawQ);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1_000_000)
      return errors.push({ line, message: `Quantity "${rawQ}" must be a whole number of at least 1` });
    lines.push({ country, productId, quantity });
  });
  return { lines, errors, fatal: null };
}

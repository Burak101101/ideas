import { normalizeCn } from "./cn";

export type ParsedRow = { line: number; date: string; declarationNo: string; cnCode: string; massG: number; broker: string };
export type ParseResult = { rows: ParsedRow[]; errors: string[]; fatal?: string };

export const MAX_ROWS = 20_000;

/** Upper limit per row: 2 000 t. Keeps values inside SQLite/Prisma Int and catches unit mistakes (g vs kg). */
export const MAX_ROW_G = 2_000_000_000;

/** How to read "1,500" / "1.500": auto = infer, reject when it cannot be told apart. */
export type NumberFormat = "auto" | "comma-decimal" | "dot-decimal";
export const NUMBER_FORMATS: NumberFormat[] = ["auto", "comma-decimal", "dot-decimal"];
export const isNumberFormat = (x: unknown): x is NumberFormat => NUMBER_FORMATS.includes(x as NumberFormat);

export type MassResult = { g: number } | { error: "invalid" | "ambiguous" | "too-large" };

const clean = (raw: string) => raw.trim().replace(/[\s\u00a0']/g, "").replace(/kg$/i, "");
/** One separator with 1–3 leading digits and exactly 3 trailing digits: "1,500" (1.5 or 1500?). */
const AMBIGUOUS = /^[1-9]\d{0,2}[.,]\d{3}$/;

/** Which decimal mark a single value proves, if any. */
function evidence(raw: string): Exclude<NumberFormat, "auto"> | null {
  const s = clean(raw);
  if (!/^[\d.,]+$/.test(s) || AMBIGUOUS.test(s)) return null;
  const dots = (s.match(/\./g) ?? []).length;
  const commas = (s.match(/,/g) ?? []).length;
  if (dots && commas) return s.lastIndexOf(",") > s.lastIndexOf(".") ? "comma-decimal" : "dot-decimal";
  if (commas > 1) return "dot-decimal";
  if (dots > 1) return "comma-decimal";
  if (commas === 1) return "comma-decimal";
  if (dots === 1) return "dot-decimal";
  return null;
}

/** Infer the decimal mark from the unambiguous values of a column. null = no or conflicting evidence. */
export function detectNumberFormat(values: string[]): Exclude<NumberFormat, "auto"> | null {
  const seen = new Set(values.map(evidence).filter((x) => x !== null));
  return seen.size === 1 ? [...seen][0]! : null;
}

/** Net mass in kg → grams. Accepts "1200", "12,5", "1.234,5", "1,234.5", "1 234". */
export function parseMass(raw: string, fmt: NumberFormat = "auto"): MassResult {
  let s = clean(raw);
  if (!s) return { error: "invalid" };
  if (fmt === "auto") {
    if (AMBIGUOUS.test(s)) return { error: "ambiguous" };
    const ev = evidence(s);
    if (ev) fmt = ev;
  }
  if (fmt !== "auto") {
    const dec = fmt === "comma-decimal" ? "," : ".";
    const thou = dec === "," ? "." : ",";
    const parts = s.split(dec);
    if (parts.length > 2) return { error: "invalid" };
    const [int, frac] = parts;
    if (frac !== undefined && frac.includes(thou)) return { error: "invalid" };
    if (int.includes(thou) && !new RegExp(`^\\d{1,3}(\\${thou}\\d{3})+$`).test(int)) return { error: "invalid" };
    s = int.split(thou).join("") + (frac !== undefined ? `.${frac}` : "");
  }
  if (!/^\d+(\.\d+)?$/.test(s)) return { error: "invalid" };
  const g = Math.round(Number(s) * 1000);
  if (!(g > 0) || !Number.isFinite(g)) return { error: "invalid" };
  if (g > MAX_ROW_G) return { error: "too-large" };
  return { g };
}

/** Backwards-compatible: grams or null for any problem. */
export function parseMassKg(raw: string, fmt: NumberFormat = "auto"): number | null {
  const r = parseMass(raw, fmt);
  return "g" in r ? r.g : null;
}

export function massError(raw: string, err: "invalid" | "ambiguous" | "too-large"): string {
  if (err === "ambiguous") return `net mass "${raw}" is ambiguous (${raw} could be ${raw.replace(/[.,]/, ".")} kg or ${raw.replace(/[.,]/, "")} kg) — choose the number format and upload again`;
  if (err === "too-large") return `net mass "${raw}" kg is above 2,000 t for a single row — check the unit (kg, not g)`;
  return `invalid net mass "${raw}"`;
}

export function parseDate(raw: string): string | null {
  const s = raw.trim();
  let y: number, m: number, d: number;
  let mt = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (mt) [y, m, d] = [+mt[1], +mt[2], +mt[3]];
  else if ((mt = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/))) [d, m, y] = [+mt[1], +mt[2], +mt[3]];
  else return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function splitLine(line: string, delim: string): string[] {
  const out: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === delim) { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim());
}

const COLS: Record<keyof Omit<ParsedRow, "line">, RegExp> = {
  date: /^(date|datum|acceptance date|declaration date|import date)/,
  declarationNo: /^(declaration|decl|mrn|entry no|customs ref|reference)(?!.*\b(date|datum)\b)/,
  cnCode: /^(cn|hs|commodity|taric|tariff)/,
  massG: /^(net mass|net weight|netmass|mass|net kg|weight)/,
  broker: /^(broker|agent|representative|forwarder|declarant)/,
};

export function parseCsv(text: string, year: number, format: NumberFormat = "auto"): ParseResult {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/);
  const header = lines[0] ?? "";
  const delim = (header.match(/;/g) ?? []).length > (header.match(/,/g) ?? []).length ? ";" : header.includes("\t") && !header.includes(",") ? "\t" : ",";
  const names = splitLine(header, delim).map((h) => h.toLowerCase().replace(/[_()]/g, " ").replace(/\s+/g, " ").trim());
  const idx = {} as Record<keyof typeof COLS, number>;
  const missing: string[] = [];
  const used = new Set<number>();
  for (const [k, re] of Object.entries(COLS) as [keyof typeof COLS, RegExp][]) {
    const i = names.findIndex((n, j) => !used.has(j) && re.test(n));
    if (i >= 0) used.add(i);
    if (i < 0 && k !== "broker" && k !== "declarationNo") missing.push(k === "massG" ? "net mass (kg)" : k === "cnCode" ? "CN code" : k);
    idx[k] = i;
  }
  if (missing.length) return { rows: [], errors: [], fatal: `Missing column(s): ${missing.join(", ")}. Expected a header like: date,declaration_no,cn_code,net_mass_kg,broker` };

  const rows: ParsedRow[] = [];
  const errors: string[] = [];
  const fmt: NumberFormat =
    format !== "auto" ? format : (detectNumberFormat(lines.slice(1, MAX_ROWS + 1).filter((l) => l.trim()).map((l) => splitLine(l, delim)[idx.massG] ?? "")) ?? "auto");
  for (let n = 1; n < lines.length; n++) {
    if (!lines[n].trim()) continue;
    if (rows.length >= MAX_ROWS) { errors.push(`Stopped after ${MAX_ROWS} rows`); break; }
    const f = splitLine(lines[n], delim);
    const line = n + 1;
    const get = (i: number) => (i >= 0 ? f[i] ?? "" : "");
    const date = parseDate(get(idx.date));
    if (!date) { errors.push(`Line ${line}: invalid date "${get(idx.date)}"`); continue; }
    if (!date.startsWith(`${year}-`)) { errors.push(`Line ${line}: date ${date} is not in ${year}`); continue; }
    const cn = normalizeCn(get(idx.cnCode));
    if (!cn) { errors.push(`Line ${line}: invalid CN code "${get(idx.cnCode)}"`); continue; }
    const m = parseMass(get(idx.massG), fmt);
    if ("error" in m) { errors.push(`Line ${line}: ${massError(get(idx.massG), m.error)}`); continue; }
    const massG = m.g;
    rows.push({ line, date, declarationNo: get(idx.declarationNo).slice(0, 60), cnCode: cn, massG, broker: get(idx.broker).slice(0, 80) });
  }
  return { rows, errors };
}

import { normalizeCn } from "./cn";

export type ParsedRow = { line: number; date: string; declarationNo: string; cnCode: string; massG: number; broker: string };
export type ParseResult = { rows: ParsedRow[]; errors: string[]; fatal?: string };

export const MAX_ROWS = 20_000;

/** Net mass in kg → grams. Accepts "1200", "12,5", "1.234,5", "1,234.5", "1 234". */
export function parseMassKg(raw: string): number | null {
  let s = raw.trim().replace(/[\s ']/g, "").replace(/kg$/i, "");
  if (!s) return null;
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  if (lastDot >= 0 && lastComma >= 0) {
    const dec = lastDot > lastComma ? "." : ",";
    const thou = dec === "." ? "," : ".";
    s = s.split(thou).join("").replace(dec, ".");
  } else if (lastComma >= 0) {
    // several commas → thousands separators; one comma → decimal comma
    s = (s.match(/,/g)!.length > 1 ? s.split(",").join("") : s.replace(",", "."));
  } else if ((s.match(/\./g) ?? []).length > 1) {
    s = s.split(".").join("");
  }
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const g = Math.round(Number(s) * 1000);
  return g > 0 && Number.isFinite(g) ? g : null;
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
  declarationNo: /^(declaration|decl|mrn|entry no|customs ref|reference)/,
  cnCode: /^(cn|hs|commodity|taric|tariff)/,
  massG: /^(net mass|net weight|netmass|mass|net kg|weight)/,
  broker: /^(broker|agent|representative|forwarder|declarant)/,
};

export function parseCsv(text: string, year: number): ParseResult {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/);
  const header = lines[0] ?? "";
  const delim = (header.match(/;/g) ?? []).length > (header.match(/,/g) ?? []).length ? ";" : header.includes("\t") && !header.includes(",") ? "\t" : ",";
  const names = splitLine(header, delim).map((h) => h.toLowerCase().replace(/[_()]/g, " ").replace(/\s+/g, " ").trim());
  const idx = {} as Record<keyof typeof COLS, number>;
  const missing: string[] = [];
  for (const [k, re] of Object.entries(COLS) as [keyof typeof COLS, RegExp][]) {
    const i = names.findIndex((n) => re.test(n));
    if (i < 0 && k !== "broker" && k !== "declarationNo") missing.push(k === "massG" ? "net mass (kg)" : k === "cnCode" ? "CN code" : k);
    idx[k] = i;
  }
  if (missing.length) return { rows: [], errors: [], fatal: `Missing column(s): ${missing.join(", ")}. Expected a header like: date,declaration_no,cn_code,net_mass_kg,broker` };

  const rows: ParsedRow[] = [];
  const errors: string[] = [];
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
    const massG = parseMassKg(get(idx.massG));
    if (massG === null) { errors.push(`Line ${line}: invalid net mass "${get(idx.massG)}"`); continue; }
    rows.push({ line, date, declarationNo: get(idx.declarationNo).slice(0, 60), cnCode: cn, massG, broker: get(idx.broker).slice(0, 80) });
  }
  return { rows, errors };
}

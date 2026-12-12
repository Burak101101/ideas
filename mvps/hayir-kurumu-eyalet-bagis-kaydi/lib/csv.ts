import { isIsoDate, iso } from "./dates";
import { parseAmount } from "./money";
import { normalizeState } from "./states";
import type { Donation } from "./types";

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

const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const FULL_MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
/** 1–12 for "Nov", "November", "Sept"; 0 otherwise. */
function month(name: string) {
  const n = name.toLowerCase();
  const i = FULL_MONTHS.indexOf(n);
  if (i >= 0) return i + 1;
  if (n === "sept") return 9;
  return MONTH_NAMES.indexOf(n) + 1;
}

/** Donation date as YYYY-MM-DD. Accepts ISO (2026-03-05, 2026-03-05T10:00, 2026/03/05), US M/D/YYYY, "Nov 3, 2026" and "3 Nov 2026". */
export function parseDonationDate(raw: string): string | null {
  const v = raw.trim();
  let m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:$|[ T])/.exec(v);
  let y: number, mo: number, d: number;
  if (m) [y, mo, d] = [+m[1], +m[2], +m[3]];
  else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:$|[ ,T])/.exec(v))) [y, mo, d] = [+m[3], +m[1], +m[2]];
  else if ((m = /^([A-Za-z]{3,9})\.? (\d{1,2}),? (\d{4})(?:$|[ ,T])/.exec(v)) && month(m[1])) [y, mo, d] = [+m[3], month(m[1]), +m[2]];
  else if ((m = /^(\d{1,2})[ -]([A-Za-z]{3,9})\.?[ -](\d{4})(?:$|[ ,T])/.exec(v)) && month(m[2])) [y, mo, d] = [+m[3], month(m[2]), +m[1]];
  else return null;
  const s = iso(y, mo, d);
  return isIsoDate(s) ? s : null;
}

export const COLUMN_ROLES = ["date", "amount", "state"] as const;
export type ColumnRole = (typeof COLUMN_ROLES)[number];
/** Index of the header cell used for each role; -1 = not chosen. */
export type Columns = Record<ColumnRole, number>;

const norm = (h: string) => h.toLowerCase().replace(/[_\-.:/]+/g, " ").replace(/\s+/g, " ").trim();

const SCORERS: Record<ColumnRole, (h: string) => number> = {
  date(h) {
    if (!/\b(date|created|received|time|timestamp|day)\b/.test(h)) return 0;
    let s = 6;
    if (/donat|gift|transaction|payment|received|created|charge/.test(h)) s += 4;
    if (/birth|update|refund|deposit|payout|settle|modified|recurring start|end/.test(h)) s -= 5;
    return Math.max(s, 1);
  },
  amount(h) {
    if (/fee|tip|net|refund|count|currency|id\b|frequency|percent|goal/.test(h)) return 0;
    if (/\b(amount|total|gross|gift|donation|value|sum)\b/.test(h)) return /amount|gross/.test(h) ? 10 : 6;
    return 0;
  },
  state(h) {
    if (/country|zip|postal|status|statement|code postal/.test(h)) return 0;
    if (/\b(state|province|region)\b/.test(h)) {
      let s = 8;
      if (/donor|billing|address|mailing|home|contact/.test(h)) s += 3;
      if (/ship/.test(h)) s -= 2;
      return s;
    }
    if (h === "st") return 5;
    return 0;
  },
};

/** Pick one header per role; a header is never used twice. */
export function detectColumns(header: string[]): Columns {
  const h = header.map(norm);
  const used = new Set<number>();
  const out = {} as Columns;
  for (const role of ["state", "amount", "date"] as const) {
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

export type RowError = { line: number; message: string };
export type DonationParse = {
  donations: Donation[];
  errors: RowError[];
  fatal: string | null;
  header: string[];
  columns: Columns;
  /** Rows without a US state (blank or a non-US region); listed in errors too. */
  nonUs: number;
};

const NONE: Columns = { date: -1, amount: -1, state: -1 };
export const MAX_ROWS = 100_000;

export function readHeader(text: string): string[] {
  return (parseCsvWithLines(text).rows[0] ?? []).map((h) => h.trim());
}

/** Parse a donation export with the given (or auto-detected) column mapping. */
export function parseDonations(text: string, override: Partial<Columns> = {}): DonationParse {
  const { rows, lineNos } = parseCsvWithLines(text);
  const header = (rows[0] ?? []).map((h) => h.trim());
  const base = { donations: [], errors: [], header, nonUs: 0 };
  if (rows.length < 2) return { ...base, columns: NONE, fatal: "The file has no data rows. Expected a header row and at least one donation row." };
  if (rows.length - 1 > MAX_ROWS) return { ...base, columns: NONE, fatal: `The file has more than ${MAX_ROWS.toLocaleString("en-US")} rows. Split it into smaller files.` };
  const columns: Columns = { ...detectColumns(header) };
  for (const role of COLUMN_ROLES) {
    const v = override[role];
    if (v !== undefined) columns[role] = Number.isInteger(v) && v >= 0 && v < header.length ? v : -1;
  }
  const missing = COLUMN_ROLES.filter((r) => columns[r] < 0);
  if (missing.length) return { ...base, columns, fatal: `Choose a column for: ${missing.join(", ")}.` };
  const picked = COLUMN_ROLES.map((r) => columns[r]);
  if (new Set(picked).size !== picked.length) return { ...base, columns, fatal: "Each field needs its own column — the same column is chosen twice." };

  const donations: Donation[] = [];
  const errors: RowError[] = [];
  let nonUs = 0;
  rows.slice(1).forEach((r, idx) => {
    const line = lineNos[idx + 1];
    const rawD = (r[columns.date] ?? "").trim();
    const date = parseDonationDate(rawD);
    if (!date) return errors.push({ line, message: `Unreadable date "${rawD}" (use YYYY-MM-DD, M/D/YYYY or Nov 3, 2026)` });
    const rawA = (r[columns.amount] ?? "").trim();
    const cents = parseAmount(rawA);
    if (cents === null) return errors.push({ line, message: `Unreadable amount "${rawA}"` });
    if (cents <= 0) return errors.push({ line, message: `Amount "${rawA}" is zero or negative (refund?) — not counted` });
    if (cents > 100_000_000_00) return errors.push({ line, message: `Amount "${rawA}" is too large` });
    const rawS = (r[columns.state] ?? "").trim();
    const state = normalizeState(rawS);
    if (!state) {
      nonUs++;
      return errors.push({ line, message: rawS ? `"${rawS}" is not a US state — not counted` : "No state — not counted" });
    }
    donations.push({ date, cents, state });
  });
  return { donations, errors, fatal: null, header, columns, nonUs };
}

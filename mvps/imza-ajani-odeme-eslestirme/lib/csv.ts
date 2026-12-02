import { parseBankDate } from "./dates";
import { parseBankAmount } from "./money";

function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const counts = [",", ";", "\t"].map((d) => [d, firstLine.split(d).length - 1] as const);
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ",";
}

/** RFC 4180-ish CSV parser with delimiter detection. Blank lines are dropped. */
export function parseCsv(input: string): string[][] {
  return parseCsvLines(input).rows;
}

/** Like parseCsv, plus `lines[i]` = 1-based file line where `rows[i]` starts (blank lines don't shift it). */
export function parseCsvLines(input: string): { rows: string[][]; lines: number[] } {
  const text = input.replace(/^﻿/, "");
  const delim = detectDelimiter(text);
  const all: string[][] = [];
  const starts: number[] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let line = 1;
  let rowStart = 1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else {
        if (c === "\n" || (c === "\r" && text[i + 1] !== "\n")) line++;
        field += c;
      }
    } else if (c === '"' && field === "") quoted = true;
    else if (c === delim) {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      all.push(row);
      starts.push(rowStart);
      line++;
      rowStart = line;
      row = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || row.length) {
    row.push(field);
    all.push(row);
    starts.push(rowStart);
  }
  const rows: string[][] = [];
  const lines: number[] = [];
  all.forEach((r, i) => {
    if (r.some((f) => f.trim() !== "")) {
      rows.push(r);
      lines.push(starts[i]);
    }
  });
  return { rows, lines };
}

/** Column indexes; -1 = not used. Either `amount` (signed) or `credit` must be set. */
export type Mapping = { date: number; description: number; amount: number; credit: number };

export function guessMapping(header: string[]): Mapping {
  const h = header.map((x) => x.trim().toLowerCase());
  const find = (re: RegExp) => h.findIndex((x) => re.test(x));
  const date = find(/date/);
  const description = find(/desc|memo|detail|payee|narrative|name/);
  const credit = find(/credit|deposit/);
  const amount = credit >= 0 ? -1 : find(/amount|amt/);
  return { date, description, amount, credit };
}

export type IncomingRow = { date: string; description: string; amountCents: number };
export type BuildResult = { payments: IncomingRow[]; outgoing: number; invalid: number[] };

/**
 * Turns CSV rows into incoming payments. `invalid` holds 1-based line numbers in the file:
 * `lines[i]` from parseCsvLines when given, otherwise the row's position.
 */
export function buildPayments(rows: string[][], map: Mapping, hasHeader: boolean, lines?: number[]): BuildResult {
  const out: BuildResult = { payments: [], outgoing: 0, invalid: [] };
  const col = map.credit >= 0 ? map.credit : map.amount;
  rows.forEach((r, i) => {
    if (hasHeader && i === 0) return;
    const line = lines?.[i] ?? i + 1;
    const date = parseBankDate(r[map.date] ?? "");
    const rawAmount = (r[col] ?? "").trim();
    if (map.credit >= 0 && rawAmount === "") {
      if (date) out.outgoing++;
      else out.invalid.push(line);
      return;
    }
    const cents = parseBankAmount(rawAmount);
    if (!date || cents === null) {
      out.invalid.push(line);
      return;
    }
    if (cents <= 0) {
      out.outgoing++;
      return;
    }
    const description = map.description >= 0 ? (r[map.description] ?? "").trim() : "";
    out.payments.push({ date, description, amountCents: cents });
  });
  return out;
}

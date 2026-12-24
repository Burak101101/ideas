/** `repeated`: column names that occur more than once in the file; later ones get a number in `headers`. */
export type Table = { headers: string[]; rows: string[][]; repeated: string[] };

export type Encoding = "utf-8" | "utf-16" | "windows-1254";

/**
 * Decodes a file: UTF-16 with a byte order mark, then strict UTF-8, then Windows-1254 (Turkish Excel; it differs from
 * the Western Windows-1252 in six letters only). A mostly valid UTF-8 file with a few damaged bytes stays UTF-8.
 */
export function decodeCsv(bytes: Uint8Array): { text: string; encoding: Encoding } {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return { text: new TextDecoder("utf-16le").decode(bytes), encoding: "utf-16" };
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return { text: new TextDecoder("utf-16be").decode(bytes), encoding: "utf-16" };
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), encoding: "utf-8" };
  } catch {
    const lossy = new TextDecoder("utf-8").decode(bytes);
    const bad = lossy.match(/\uFFFD/g)?.length ?? 0;
    const valid = lossy.match(/[\u0080-\uFFFC]/g)?.length ?? 0;
    if (valid > bad) return { text: lossy, encoding: "utf-8" };
    return { text: new TextDecoder("windows-1254").decode(bytes), encoding: "windows-1254" };
  }
}

/** Detects the delimiter (comma, semicolon or tab) from the first line that has one; title lines may come before it. */
export function detectDelimiter(text: string): string {
  const firstLine = text.slice(0, 20_000).split(/\r\n|\n|\r/).find((l) => [",", ";", "\t"].some((d) => countOutsideQuotes(l, d) > 0)) ?? "";
  const counts = [",", ";", "\t"].map((d) => ({ d, n: countOutsideQuotes(firstLine, d) }));
  counts.sort((a, b) => b.n - a.n);
  return counts[0].n > 0 ? counts[0].d : ",";
}

function countOutsideQuotes(line: string, d: string): number {
  let n = 0;
  let q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (!q && ch === d) n++;
  }
  return n;
}

/** RFC 4180-ish parser: quoted fields, escaped quotes, CRLF, BOM, blank lines skipped. */
export function parseRecords(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const d = detectDelimiter(text);
  const records: string[][] = [];
  let field = "";
  let row: string[] = [];
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
      } else field += ch;
    } else if (ch === '"') q = true;
    else if (ch === d) { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      records.push(row); row = [];
    } else field += ch;
  }
  if (field !== "" || row.length) { row.push(field); records.push(row); }
  return records.filter((r) => r.some((c) => c.trim() !== "")).map((r) => r.map((c) => c.trim()));
}

/** Uses one record as the header and the ones below it as rows. Every column that holds data gets a unique name. */
export function toTable(records: string[][], headerRow = 0): Table {
  const head = records[headerRow] ?? [];
  const rows = records.slice(headerRow + 1);
  const used = new Set(head);
  const seen = new Set<string>();
  const repeated = new Set<string>();
  const headers = head.map((h, i) => {
    if (!h && !rows.some((r) => r[i])) return "";
    const name = h || `Column ${i + 1}`;
    if (!seen.has(name)) { seen.add(name); return name; }
    if (h) repeated.add(h);
    let n = 2;
    while (used.has(`${name} (${n})`) || seen.has(`${name} (${n})`)) n++;
    seen.add(`${name} (${n})`);
    return `${name} (${n})`;
  });
  return { headers, rows, repeated: [...repeated] };
}

/** How many rows are the same in every column as an earlier row. */
export const repeatedRows = (rows: string[][]): number => rows.length - new Set(rows.map((r) => JSON.stringify(r))).size;

export const parseCsv = (input: string): Table => toTable(parseRecords(input));

/** A spreadsheet may run a cell starting with one of these as a formula (including the full-width forms). */
const FORMULA_START = /^(\s*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20]|[\t\r\n])/;
const PLAIN_NEGATIVE = /^-\d+(\.\d+)?$/;

/**
 * Writes comma-separated CSV. Text that could run as a formula gets a leading apostrophe, because the values
 * come from files made by others. Semicolons and tabs are quoted too: some locales split on them.
 */
export function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((r) => r.map((c) => {
      const raw = String(c);
      const s = FORMULA_START.test(raw) && !PLAIN_NEGATIVE.test(raw) ? `'${raw}` : raw;
      return /[",;\t\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(","))
    .join("\r\n") + "\r\n";
}

/** Returns a user-facing message when the file is clearly not a text CSV (PDF, Excel, other binary), else null. */
export function notCsvReason(name: string, text: string): string | null {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  const head = text.slice(0, 2048);
  if (ext === "pdf" || head.startsWith("%PDF"))
    return "This looks like a PDF. PDF invoices can't be read yet — download the statement as CSV from the extranet, or export it to CSV from a spreadsheet, and upload that.";
  if (["xls", "xlsx", "xlsm", "ods", "numbers"].includes(ext) || head.startsWith("PK\u0003\u0004") || /^[\u00D0\u011E]\u00CF\u0011\u00E0/.test(head))
    return "This looks like an Excel / spreadsheet file. Open it and use “Save as → CSV”, then upload the CSV.";
  if (/[\u0000-\u0008\u000E-\u001F]/.test(head))
    return "This file is not a text CSV. Save the report as CSV with a header row and try again.";
  return null;
}

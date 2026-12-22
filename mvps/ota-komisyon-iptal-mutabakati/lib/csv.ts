export type Table = { headers: string[]; rows: string[][] };

/** Detects the delimiter from the header line: comma, semicolon or tab. */
export function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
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
export function parseCsv(input: string): Table {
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
  const nonEmpty = records.filter((r) => r.some((c) => c.trim() !== ""));
  const [head = [], ...rows] = nonEmpty;
  return { headers: head.map((h) => h.trim()), rows: rows.map((r) => r.map((c) => c.trim())) };
}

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
  if (["xls", "xlsx", "xlsm", "ods", "numbers"].includes(ext) || head.startsWith("PK\u0003\u0004") || head.startsWith("\u00D0\u00CF\u0011\u00E0"))
    return "This looks like an Excel / spreadsheet file. Open it and use “Save as → CSV”, then upload the CSV.";
  if (/\u0000/.test(head) || (head.match(/\uFFFD/g)?.length ?? 0) > 10)
    return "This file is not a text CSV. Save the report as CSV with a header row and try again.";
  return null;
}

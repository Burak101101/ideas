/** US-style amount ("$12,345.67", "(500)", "-500") to integer cents; null when it cannot be read safely. */
export function parseMoney(raw: string): number | null {
  let s = raw.trim().replace(/\s+/g, "");
  let sign = 1;
  const paren = /^\((.*)\)$/.exec(s);
  if (paren) {
    sign = -1;
    s = paren[1];
  }
  s = s.replace(/^\$/, "");
  if (/^[-−]/.test(s)) {
    if (paren) return null;
    sign = -1;
    s = s.slice(1).replace(/^\$/, "");
  }
  if (!/^(\d{1,3}(,\d{3})+|\d+)?(\.\d*)?$/.test(s) || !/\d/.test(s)) return null;
  const n = Number(s.replace(/,/g, ""));
  if (!(n <= 1e11)) return null;
  const cents = Math.round(n * 100 + 1e-6);
  return cents === 0 ? 0 : sign * cents;
}

/** Plain non-negative number with optional thousands commas. */
export function parseNumber(raw: string): number | null {
  const s = raw.trim();
  if (!/^(\d{1,3}(,\d{3})+|\d+)?(\.\d*)?$/.test(s) || !/\d/.test(s)) return null;
  const n = Number(s.replace(/,/g, ""));
  return n <= 1e11 ? n : null;
}

export function parsePercent(raw: string): number | null {
  const n = parseNumber(raw.trim().replace(/\s*%$/, ""));
  return n !== null && n <= 100 ? n : null;
}

export function formatMoney(cents: number): string {
  const s = (Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${cents < 0 ? "-" : ""}$${s}`;
}

/** At least two decimals, up to four when they carry information. */
export function formatPercent(pct: number): string {
  return `${pct.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}%`;
}

export function splitExclusions(raw: string): string[] {
  const seen = new Set<string>();
  return raw
    .split(/[\n;,]/)
    .map((x) => x.trim().replace(/^[-•*]\s*/, ""))
    .filter((x) => {
      const key = words(x).join(" ");
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

const FILLER = new Set(["and", "of", "the", "for", "to", "a", "an", "or", "in", "on"]);

function singular(w: string): string {
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 4 && /(x|ch|sh|ss)es$/.test(w)) return w.slice(0, -2);
  return w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
}

/** Lower-case singular words without filler, so "Repairs of the roof" and "roof repair" compare equal. */
export function words(s: string): string[] {
  return (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((w) => !FILLER.has(w))
    .map(singular);
}

/** The exclusion whose every word appears in the line name. */
export function matchExclusion(name: string, exclusions: string[]): string | null {
  const have = new Set(words(name));
  return exclusions.find((e) => words(e).every((w) => have.has(w))) ?? null;
}

const GENERIC = new Set(["fee", "cost", "expense", "charge", "service", "repair", "replacement", "maintenance", "improvement", "other", "general", "building", "common", "area", "property"]);

/** An exclusion that shares a telling word with the line but does not fully match. */
export function similarExclusion(name: string, exclusions: string[]): string | null {
  const have = new Set(words(name));
  return exclusions.find((e) => words(e).some((w) => !GENERIC.has(w) && have.has(w))) ?? null;
}

const UNCONTROLLABLE = new Set(["tax", "insurance", "utility", "electric", "electricity", "water", "sewer", "gas", "snow", "ice"]);

/** Costs that leases usually leave outside a cap. Only a starting guess; the user can change it. */
export function guessControllable(name: string): boolean {
  return !words(name).some((w) => UNCONTROLLABLE.has(w));
}

export interface PastedLines {
  lines: { name: string; amount: string }[];
  /** Headings, totals and rows without an amount. */
  skipped: string[];
  /** Rows where the building total cannot be told from the other figures. */
  unclear: string[];
  /** At least one accepted row had more than one amount. */
  several: boolean;
}

const NOT_A_COST = /\b(sub-?\s?)?totals?\b|\b(amount|balance) due\b|\b(tenant|your|our)(['’]s)?\s+(pro[- ]?rata\s+)?share\b/i;
const isPercent = (s: string) => /^\d*\.?\d+%$/.test(s);
const isDash = (s: string) => /^[-–—]+$/.test(s);
const isBare = (s: string) => /^\d+$/.test(s);
const isYear = (s: string) => /^20[1-4]\d$/.test(s);

/** Splits "name  figure  figure …" where the columns are only separated by spaces. */
function splitSpaced(row: string): { name: string; cells: string[] } {
  const parts = row.replace(/\$\s+/g, "$").replace(/(\d)\s+%/g, "$1%").split(/\s+/);
  let at = parts.length;
  while (at > 0 && (parseMoney(parts[at - 1]) !== null || isPercent(parts[at - 1]) || isDash(parts[at - 1]))) at--;
  // "Building 7 $1,800.00": a plain number in front of dollar figures belongs to the name.
  while (at < parts.length - 1 && isBare(parts[at]) && parts.slice(at + 1).some((p) => p.includes("$"))) at++;
  return { name: parts.slice(0, at).join(" ").replace(/[\s:]+$/, ""), cells: parts.slice(at) };
}

/**
 * Rows copied from a spreadsheet, a PDF or typed as "name  amount". With several amounts the first is the building
 * total, but only when it is also the largest: a tenant's part cannot exceed it.
 */
export function parsePastedLines(text: string): PastedLines {
  const out: PastedLines = { lines: [], skipped: [], unclear: [], several: false };
  for (const raw of text.split(/\r?\n/)) {
    const row = raw.trim();
    if (!row) continue;
    const tabbed = row.includes("\t");
    let name = "";
    let cells: string[] = [];
    if (tabbed) {
      const all = raw.split("\t").map((c) => c.trim());
      const n = all.findIndex((c) => /\p{L}/u.test(c));
      if (n >= 0) [name, cells] = [all[n], all.slice(n + 1)];
    } else ({ name, cells } = splitSpaced(row));

    const amounts = cells.filter((c) => parseMoney(c) !== null);
    const first = amounts[0];
    const heading = first !== undefined && amounts.length === 1 && !tabbed && isBare(first) && (Number(first) < 100 || /\b[A-Z]{2}$/.test(name) && first.length === 5);
    if (!/\p{L}/u.test(name) || first === undefined || NOT_A_COST.test(name) || isYear(first) || heading) {
      out.skipped.push(row.replace(/\t+/g, " "));
      continue;
    }
    const size = (c: string) => Math.abs(parseMoney(c)!);
    const percentFirst = !tabbed && cells.findIndex(isPercent) >= 0 && cells.findIndex(isPercent) < cells.indexOf(first);
    if (percentFirst || amounts.some((a) => size(a) > size(first))) {
      out.unclear.push(row.replace(/\t/g, "  "));
      continue;
    }
    if (amounts.length > 1) out.several = true;
    out.lines.push({ name, amount: first });
  }
  return out;
}

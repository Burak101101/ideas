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
  skipped: string[];
}

/** Rows copied from a spreadsheet or typed as "name  amount". The first amount after the name is used. */
export function parsePastedLines(text: string): PastedLines {
  const out: PastedLines = { lines: [], skipped: [] };
  for (const raw of text.split(/\r?\n/)) {
    const row = raw.trim();
    if (!row) continue;
    let name = "";
    let amount = "";
    if (row.includes("\t")) {
      const cells = raw.split("\t").map((c) => c.trim());
      const n = cells.findIndex((c) => /\p{L}/u.test(c));
      if (n >= 0) {
        name = cells[n];
        amount = cells.slice(n + 1).find((c) => parseMoney(c) !== null) ?? "";
      }
    } else {
      const m = /^(.*\p{L}.*?)[\s:]+(\(?[-−]?\$?\s?[\d,]*\.?\d+\)?)$/u.exec(row);
      if (m && parseMoney(m[2]) !== null) {
        name = m[1].trim();
        amount = m[2];
      }
    }
    if (!name || !amount || /^(sub-?\s?|grand\s)?totals?\b/i.test(name)) out.skipped.push(row.replace(/\t+/g, " "));
    else out.lines.push({ name, amount });
  }
  return out;
}

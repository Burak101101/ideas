export type DecimalMark = "." | ",";

/** Digits, separators and a leading minus only; "(15.00)" and "15.00-" are negative. Null when there is no digit. */
function cleanNumber(raw: string | undefined): string | null {
  let s = (raw ?? "").trim().replace(/\u2212/g, "-");
  let neg = false;
  if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
  s = s.replace(/\p{L}+\.?/gu, "").replace(/[^\d.,\-]/g, ""); // the dot of "Rs." or "TL." is not a decimal point
  if (/^-|\d[.,]?-$/.test(s)) { neg = !neg; s = s.replace(/^-|-$/, ""); }
  if (!/\d/.test(s)) return null;
  return neg ? `-${s}` : s;
}

/** The decimal mark a cleaned number shows; "ambiguous" for one separator with three digits after it ("1.500"). */
function markOf(s: string): DecimalMark | "ambiguous" | null {
  const dot = s.lastIndexOf("."), comma = s.lastIndexOf(",");
  if (dot < 0 && comma < 0) return null;
  if (dot >= 0 && comma >= 0) return dot > comma ? "." : ",";
  const sep: DecimalMark = dot >= 0 ? "." : ",";
  const parts = s.replace("-", "").split(sep);
  if (parts.length > 2) return sep === "." ? "," : "."; // a repeated separator groups thousands
  return parts[1].length === 3 && /^[1-9]\d{0,2}$/.test(parts[0]) ? "ambiguous" : sep;
}

/**
 * Finds the decimal mark used in a set of amounts. `mark` is null without evidence or when values disagree;
 * `ambiguous` is then the first value that could be read two ways.
 */
export function decimalMark(values: (string | undefined)[]): { mark: DecimalMark | null; ambiguous: string | null } {
  const found = new Set<DecimalMark>();
  let ambiguous: string | null = null;
  for (const v of values) {
    const c = cleanNumber(v);
    const m = c == null ? null : markOf(c);
    if (m === "ambiguous") ambiguous ??= v!.trim();
    else if (m) found.add(m);
  }
  const mark = found.size === 1 ? [...found][0] : null;
  return { mark, ambiguous: mark ? null : ambiguous };
}

/**
 * Parses money-like strings: "1,234.50", "1.234,50", "€ 120", "(15.00)". Returns null when not a number.
 * "1.500" / "1,500" are thousands unless `mark` says that separator is the decimal mark ("any": always decimal).
 */
export function parseAmount(raw: string | undefined, mark: DecimalMark | "any" | null = null): number | null {
  const s = cleanNumber(raw);
  if (s == null) return null;
  let m = markOf(s);
  if (m === "ambiguous") {
    const sep: DecimalMark = s.includes(".") ? "." : ",";
    m = mark === "any" || mark === sep ? sep : sep === "." ? "," : ".";
  }
  const n = Number(m === "," ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

/** "Total", "Grand total:", "Genel toplam": a summary row, not a reservation number. */
export const isTotalLabel = (s: string) => !/\d/.test(s) && /\b(sub)?(totals?|toplam[ıi]?)(?![\p{L}])/iu.test(s);

/** Reservation numbers are compared without a leading "#", spaces or letter case. */
export const normId = (s: string) => s.trim().replace(/^#/, "").replace(/\s+/g, "").toUpperCase();

const MONTHS = [
  ["jan", "january", "oca", "ocak"], ["feb", "february", "sub", "subat"], ["mar", "march", "mart"], ["apr", "april", "nis", "nisan"],
  ["may", "mayis"], ["jun", "june", "haz", "haziran"], ["jul", "july", "tem", "temmuz"], ["aug", "august", "agu", "agustos"],
  ["sep", "sept", "september", "eyl", "eylul"], ["oct", "october", "eki", "ekim"], ["nov", "november", "kas", "kasim"], ["dec", "december", "ara", "aralik"],
];

/** "1 Nov 2026", "Nov 1, 2026", "01-Kas-26": day, month name and year, or null. */
function monthNameDate(s: string): [number, number, number] | null {
  const words = statusKey(s).replace(/ı/g, "i").split(/[\s,.\-/]+/);
  const m = words.map((w) => MONTHS.findIndex((names) => names.includes(w))).find((i) => i >= 0);
  if (m == null) return null;
  const nums = words.filter((w) => /^(\d{1,2}|\d{4})$/.test(w));
  const day = nums.find((w) => w.length <= 2);
  const year = nums.find((w) => w.length === 4) ?? nums.filter((w) => w !== day || nums.indexOf(w) !== nums.lastIndexOf(w))[0];
  if (!day || !year) return null;
  return [year.length === 4 ? +year : 2000 + +year, m + 1, +day];
}

export type DateOrder = "dmy" | "mdy";

/** "11/05/2026" or "11-05-2026": the first two numbers can be day and month in either order. Dotted dates are day.month. */
const TWO_WAY_DATE = /^(\d{1,2})([/-])(\d{1,2})\2(\d{4})/;

/**
 * Finds the day/month order used in a set of dates. `order` is null without evidence or when values disagree;
 * `ambiguous` is then the first date that could be read two ways. `numeric`: there are dates the order applies to.
 */
export function dateOrder(values: (string | undefined)[]): { order: DateOrder | null; ambiguous: string | null; numeric: boolean } {
  const found = new Set<DateOrder>();
  let ambiguous: string | null = null;
  let numeric = false;
  for (const v of values) {
    const r = TWO_WAY_DATE.exec(v?.trim() ?? "");
    if (!r) continue;
    numeric = true;
    const a = +r[1], b = +r[3];
    if (a > 12 && b <= 12) found.add("dmy");
    else if (b > 12 && a <= 12) found.add("mdy");
    else if (a !== b && a <= 12) ambiguous ??= r[0];
  }
  const order = found.size === 1 ? [...found][0] : null;
  return { order, ambiguous: order ? null : ambiguous, numeric };
}

/**
 * Parses YYYY-MM-DD, DD.MM.YYYY, DD/MM/YYYY or MM/DD/YYYY and dates with an English or Turkish month name.
 * `order` decides slashed dates that could be either (day first when not given). Returns a UTC day number.
 */
export function parseDate(raw: string | undefined, order: DateOrder | null = null): number | null {
  if (!raw) return null;
  const s = raw.trim();
  let y: number, m: number, d: number;
  let r = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s);
  if (r) { y = +r[1]; m = +r[2]; d = +r[3]; }
  else if ((r = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(s))) {
    let a = +r[1], b = +r[2];
    if (TWO_WAY_DATE.test(s) && a <= 12 && (b > 12 || order === "mdy")) [a, b] = [b, a];
    d = a; m = b; y = +r[3];
  } else {
    const named = monthNameDate(s);
    if (!named) return null;
    [y, m, d] = named;
  }
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const t = Date.UTC(y, m - 1, d);
  const check = new Date(t);
  if (check.getUTCDate() !== d) return null;
  return Math.round(t / 86_400_000);
}

export function nightsBetween(checkIn: string | undefined, checkOut: string | undefined, order: DateOrder | null = null): number | null {
  const a = parseDate(checkIn, order);
  const b = parseDate(checkOut, order);
  if (a == null || b == null || b < a) return null;
  return b - a;
}

export type Status = "active" | "cancelled" | "noshow";
export type StatusOverrides = Record<string, Status>; // statusKey -> meaning chosen by the user

/** Case-, accent- and whitespace-insensitive key for a status value. */
export function statusKey(raw: string | undefined): string {
  return (raw ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

export function detectStatus(raw: string | undefined): Status {
  const s = statusKey(raw).replace(/[\s_\-]/g, "");
  if (/^(no?show|didnotarrive|notarrived)/.test(s) || s.includes("noshow")) return "noshow";
  // Turkish: "Gelmedi", "Gelmeyen", "Gelmemiş", "Giriş yapmadı"
  if (/gelme(di|yen|mis|mı[sş])|girisyapmad/.test(s)) return "noshow";
  if (/cancel|iptal|storn|annul/.test(s)) return "cancelled";
  return "active";
}

/** Reads stored status meanings; damaged entries are dropped. */
export function parseOverrides(raw: string | null): StatusOverrides {
  try {
    const o: unknown = JSON.parse(raw ?? "{}");
    if (!o || typeof o !== "object" || Array.isArray(o)) return {};
    return Object.fromEntries(Object.entries(o).filter(([, v]) => ["active", "cancelled", "noshow"].includes(v)));
  } catch {
    return {};
  }
}

export function normalizeStatus(raw: string | undefined, overrides: StatusOverrides = {}): Status {
  return overrides[statusKey(raw)] ?? detectStatus(raw);
}

export type StatusValue = { key: string; value: string; count: number; status: Status; overridden: boolean };

/** Distinct status values in a column, in order of first appearance. */
export function distinctStatuses(values: string[], overrides: StatusOverrides): StatusValue[] {
  const by = new Map<string, StatusValue>();
  for (const v of values) {
    const key = statusKey(v);
    const cur = by.get(key);
    if (cur) { cur.count++; continue; }
    by.set(key, { key, value: v.trim(), count: 1, status: normalizeStatus(v, overrides), overridden: key in overrides });
  }
  return [...by.values()];
}

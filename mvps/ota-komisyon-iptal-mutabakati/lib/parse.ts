/** Parses money-like strings: "1,234.50", "1.234,50", "€ 120", "(15.00)". Returns null when not a number. */
export function parseAmount(raw: string | undefined): number | null {
  if (raw == null) return null;
  let s = raw.trim();
  if (!s) return null;
  let neg = false;
  if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
  s = s.replace(/[^\d.,\-]/g, "");
  if (s.startsWith("-")) { neg = !neg; s = s.slice(1); }
  if (!/\d/.test(s)) return null;
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  if (lastDot >= 0 && lastComma >= 0) {
    s = lastComma > lastDot ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (lastComma >= 0) {
    const decimals = s.length - lastComma - 1;
    const commas = s.split(",").length - 1;
    s = commas === 1 && decimals !== 3 ? s.replace(",", ".") : s.replace(/,/g, "");
  } else if (lastDot >= 0) {
    const dots = s.split(".").length - 1;
    if (dots > 1) s = s.replace(/\./g, "");
  }
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return neg ? -n : n;
}

/** Reservation numbers are compared without a leading "#", spaces or letter case. */
export const normId = (s: string) => s.trim().replace(/^#/, "").replace(/\s+/g, "").toUpperCase();

/** Parses YYYY-MM-DD, DD.MM.YYYY, DD/MM/YYYY (MM/DD/YYYY when the day part is > 12). Returns a UTC day number. */
export function parseDate(raw: string | undefined): number | null {
  if (!raw) return null;
  const s = raw.trim();
  let y: number, m: number, d: number;
  let r = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (r) { y = +r[1]; m = +r[2]; d = +r[3]; }
  else if ((r = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(s))) {
    let a = +r[1], b = +r[2];
    if (r[0].includes("/") && b > 12 && a <= 12) [a, b] = [b, a];
    d = a; m = b; y = +r[3];
  } else return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const t = Date.UTC(y, m - 1, d);
  const check = new Date(t);
  if (check.getUTCDate() !== d) return null;
  return Math.round(t / 86_400_000);
}

export function nightsBetween(checkIn: string | undefined, checkOut: string | undefined): number | null {
  const a = parseDate(checkIn);
  const b = parseDate(checkOut);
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

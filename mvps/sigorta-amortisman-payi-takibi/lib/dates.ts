const RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isISODate(x: unknown): x is string {
  if (typeof x !== "string") return false;
  const m = RE.exec(x);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

const toUTC = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromUTC = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (iso: string, days: number) => fromUTC(toUTC(iso) + days * 86_400_000);

/** Same calendar day one or more years later; 29 Feb rolls to 28 Feb. */
export function addYears(iso: string, years: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const last = new Date(Date.UTC(y + years, m, 0)).getUTCDate();
  return fromUTC(Date.UTC(y + years, m - 1, Math.min(d, last)));
}

export const diffDays = (from: string, to: string) => Math.round((toUTC(to) - toUTC(from)) / 86_400_000);

export function localToday(now: Date = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

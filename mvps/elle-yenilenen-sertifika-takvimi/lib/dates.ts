/** Calendar dates are plain YYYY-MM-DD strings; arithmetic happens in UTC days. */
const RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY = 86_400_000;

export function isDate(s: unknown): s is string {
  if (typeof s !== "string") return false;
  const m = RE.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

const toMs = (s: string) => Date.parse(s + "T00:00:00Z");
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (s: string, n: number) => fromMs(toMs(s) + n * DAY);
/** a - b in days */
export const diffDays = (a: string, b: string) => Math.round((toMs(a) - toMs(b)) / DAY);

export function addMonths(s: string, n: number) {
  const [y, m, d] = s.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(d, last));
  return first.toISOString().slice(0, 10);
}

export const monthKey = (s: string) => s.slice(0, 7);

/** Today in the server's local time zone (TZ), as YYYY-MM-DD. APP_TODAY pins it (used by the e2e tests). */
export function today(now = new Date()) {
  const pinned = process.env.APP_TODAY;
  if (pinned && isDate(pinned)) return pinned;
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthLabel = (key: string) => `${MONTHS[+key.slice(5, 7) - 1]} ${key.slice(0, 4)}`;

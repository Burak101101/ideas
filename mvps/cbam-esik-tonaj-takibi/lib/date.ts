/** Today's date in the server's time zone (TZ env var), as YYYY-MM-DD. */
export function todayIso(now = new Date()) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: process.env.TZ || undefined, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return p;
}
export const currentYear = () => Number(todayIso().slice(0, 4));

export function parseYear(raw: string | string[] | undefined): number {
  const y = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(y) && y >= 2023 && y <= 2100 ? y : currentYear();
}

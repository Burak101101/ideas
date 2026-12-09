const t = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 3 });
const k = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 3 });

export const tonnes = (g: number) => `${t.format(g / 1_000_000)} t`;
export const kg = (g: number) => `${k.format(g / 1000)} kg`;
export const pct = (p: number) => `${p.toFixed(1)}%`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function longDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "73181590" → "7318 15 90" */
export function cnDisplay(code: string) {
  return [code.slice(0, 4), code.slice(4, 6), code.slice(6, 8), code.slice(8)].filter(Boolean).join(" ");
}

export function money(cents: number, symbol = "$"): string {
  const abs = Math.abs(cents) / 100;
  const s = abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${cents < 0 ? "−" : ""}${symbol}${s}`;
}

export function pct(n: number | null, signed = true): string {
  if (n === null || !Number.isFinite(n)) return "—";
  const r = Math.round(n * 10) / 10;
  const v = Math.abs(r).toLocaleString("en-US", { maximumFractionDigits: 1 });
  if (!signed) return `${v}%`;
  return `${r > 0 ? "+" : r < 0 ? "−" : ""}${v}%`;
}

export function hours(n: number): string {
  return `${(Math.round(n * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })} h`;
}

export function num(n: number): string {
  return (Math.round(n * 10000) / 10000).toLocaleString("en-US", { maximumFractionDigits: 4 });
}

export function date(d: Date): string {
  return d.toISOString().slice(0, 10);
}

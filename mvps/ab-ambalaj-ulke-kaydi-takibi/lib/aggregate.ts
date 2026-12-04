import { countryName } from "./rules";
import { MATERIALS, type Grams, type OrderLine, type Product } from "./types";

export type Row = { country: string; grams: Grams; total: number };
export type Table = { rows: Row[]; totals: Grams; skipped: number };

const toMg = (g: number) => Math.round(g * 1000);
const fromMg = (mg: number) => mg / 1000;
const zero = (): Grams => ({ paper: 0, plastic: 0, glass: 0, metal: 0 });

export function aggregate(lines: OrderLine[], products: Product[]): Table {
  const byId = new Map(products.map((p) => [p.id, p]));
  const mg = new Map<string, Grams>();
  let skipped = 0;
  for (const l of lines) {
    const p = byId.get(l.productId);
    if (!p) { skipped++; continue; }
    const acc = mg.get(l.country) ?? zero();
    for (const m of MATERIALS) acc[m] += toMg(p.grams[m]) * l.quantity;
    mg.set(l.country, acc);
  }
  const totalsMg = zero();
  const rows = [...mg.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([country, g]) => {
      const grams = zero();
      let t = 0;
      for (const m of MATERIALS) { grams[m] = fromMg(g[m]); t += g[m]; totalsMg[m] += g[m]; }
      return { country, grams, total: fromMg(t) };
    });
  const totals = zero();
  for (const m of MATERIALS) totals[m] = fromMg(totalsMg[m]);
  return { rows, totals, skipped };
}

export const grandTotal = (t: Table) => MATERIALS.reduce((s, m) => s + toMg(t.totals[m]), 0) / 1000;

/** Grams → kilograms without float noise (weights are at most milligram-precise). */
export const toKg = (g: number) => Math.round(g * 1000) / 1_000_000;

export function tableToCsv(t: Table, opts: { kg?: boolean } = {}): string {
  const kgHead = opts.kg ? [...MATERIALS.map((m) => `${m}_kg`), "total_kg"] : [];
  const kgCells = (g: Grams, total: number) => (opts.kg ? [...MATERIALS.map((m) => toKg(g[m])), toKg(total)] : []);
  const head = ["country", "country_name", ...MATERIALS.map((m) => `${m}_g`), "total_g", ...kgHead].join(",");
  const body = t.rows.map((r) => [r.country, countryName(r.country), ...MATERIALS.map((m) => r.grams[m]), r.total, ...kgCells(r.grams, r.total)].join(","));
  const g = grandTotal(t);
  const total = ["TOTAL", "", ...MATERIALS.map((m) => t.totals[m]), g, ...kgCells(t.totals, g)].join(",");
  return [head, ...body, total].join("\n") + "\n";
}

const quarterOf = (date: string) => `${date.slice(0, 4)}-Q${Math.ceil(Number(date.slice(5, 7)) / 3)}`;

/** Reporting periods present in dated orders: each year (newest first) followed by its quarters (newest first). */
export function periodsOf(lines: OrderLine[]): string[] {
  const years = new Map<string, Set<string>>();
  for (const l of lines) if (l.date) {
    const y = l.date.slice(0, 4);
    if (!years.has(y)) years.set(y, new Set());
    years.get(y)!.add(quarterOf(l.date));
  }
  return [...years.keys()].sort().reverse().flatMap((y) => [y, ...[...years.get(y)!].sort().reverse()]);
}

/** "" keeps every line; "2026" or "2026-Q4" keeps dated lines in that period (undated lines are dropped). */
export function filterByPeriod(lines: OrderLine[], period: string): OrderLine[] {
  if (!period) return lines;
  return lines.filter((l) => !!l.date && (period.includes("-Q") ? quarterOf(l.date) === period : l.date.startsWith(period)));
}

export function dateRange(lines: OrderLine[]): { from: string; to: string; undated: number } | null {
  const dated = lines.map((l) => l.date).filter((d): d is string => !!d).sort();
  if (!dated.length) return null;
  return { from: dated[0], to: dated[dated.length - 1], undated: lines.length - dated.length };
}

export const periodLabel = (p: string) => (p ? p.replace("-", " ") : "all dates");

export const formatGrams = (g: number) => g.toLocaleString("en-US", { maximumFractionDigits: 3 });

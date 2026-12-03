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

export function tableToCsv(t: Table): string {
  const head = ["country", "country_name", ...MATERIALS.map((m) => `${m}_g`), "total_g"].join(",");
  const body = t.rows.map((r) => [r.country, countryName(r.country), ...MATERIALS.map((m) => r.grams[m]), r.total].join(","));
  const total = ["TOTAL", "", ...MATERIALS.map((m) => t.totals[m]), grandTotal(t)].join(",");
  return [head, ...body, total].join("\n") + "\n";
}

export const formatGrams = (g: number) => g.toLocaleString("en-US", { maximumFractionDigits: 3 });

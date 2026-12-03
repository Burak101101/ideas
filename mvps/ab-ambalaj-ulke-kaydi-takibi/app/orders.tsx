"use client";
import { useState } from "react";
import { aggregate, formatGrams, grandTotal, tableToCsv } from "@/lib/aggregate";
import { parseOrders, type OrderParse } from "@/lib/csv";
import { countryName } from "@/lib/rules";
import { MATERIALS, MATERIAL_LABEL, type AppState } from "@/lib/types";
import { downloadText } from "./download";
import { badge, btn, btnGhost, card, h2, label } from "./ui";

const EXAMPLE = "order_id,country,product,quantity\n1001,DE,Product A,2\n1002,FR,Product B,1\n1003,DE,Product B,1\n";

export function Orders({ state, update, today }: { state: AppState; update: (f: (s: AppState) => AppState) => void; today: string }) {
  const [result, setResult] = useState<(OrderParse & { file: string }) | null>(null);
  const table = aggregate(state.orders, state.products);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const r = parseOrders(await f.text(), state.products);
    setResult({ ...r, file: f.name });
    if (!r.fatal && r.lines.length) update((s) => ({ ...s, orders: r.lines, ordersFile: f.name }));
  };

  return (
    <section aria-labelledby="orders-h" className="space-y-4">
      <h2 id="orders-h" className={h2}>3. Packaging shipped per country</h2>
      <div className={card}>
        <p className="text-sm text-ink/80">
          Export your orders as CSV with a <b>country</b> column (code like DE or name like Germany), a <b>product</b> column (name or SKU) and an optional <b>quantity</b> column. A new upload replaces the previous one.
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div>
            <label className={label} htmlFor="orders-file">Orders CSV file</label>
            <input id="orders-file" type="file" accept=".csv,text/csv,text/plain" onChange={onFile} disabled={!state.products.length} className="mt-1 block text-sm" />
          </div>
          <button type="button" className={btnGhost} onClick={() => downloadText("orders-example.csv", EXAMPLE)}>Example CSV</button>
          {state.orders.length > 0 && (
            <button type="button" className={btnGhost} onClick={() => { update((s) => ({ ...s, orders: [], ordersFile: "" })); setResult(null); }}>Clear orders</button>
          )}
        </div>
        {!state.products.length && <p className="mt-2 text-sm text-ochre">Add your products first so order rows can be matched.</p>}
        {result && (
          <div role="status" className="mt-3 text-sm">
            {result.fatal ? <p className="text-clay">{result.fatal}</p> : (
              <p>{result.lines.length ? `Imported ${result.lines.length} order rows from ${result.file}.` : `No usable rows in ${result.file}; previous data kept.`}
                {result.errors.length > 0 && ` ${result.errors.length} rows skipped:`}</p>
            )}
            {result.errors.length > 0 && (
              <ul aria-label="Skipped rows" className="mt-1 max-h-40 list-disc overflow-auto pl-5 text-clay">
                {result.errors.map((er) => <li key={er.line}>Line {er.line}: {er.message}</li>)}
              </ul>
            )}
          </div>
        )}
        {!result && state.ordersFile && <p className="mt-3 text-sm text-ink/70">Showing {state.orders.length} order rows from {state.ordersFile}.</p>}
      </div>

      {table.rows.length > 0 && (
        <div className={card}>
          <div className="overflow-x-auto">
            <table aria-label="Packaging weight by country and material" className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-line text-left">
                  <th className="py-2 pr-3">Country</th>
                  {MATERIALS.map((m) => <th key={m} className="py-2 pr-3 text-right">{MATERIAL_LABEL[m]} (g)</th>)}
                  <th className="py-2 text-right">Total (g)</th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((r) => (
                  <tr key={r.country} className="border-b border-line/60">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      {countryName(r.country)} <span className="text-ink/50">{r.country}</span>
                      {!state.countries.includes(r.country) && <span className={`${badge} ml-2 bg-ochre-soft text-ochre`}>not in your list</span>}
                    </th>
                    {MATERIALS.map((m) => <td key={m} className="py-2 pr-3 text-right tabular-nums">{formatGrams(r.grams[m])}</td>)}
                    <td className="py-2 text-right font-medium tabular-nums">{formatGrams(r.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-semibold">
                  <th scope="row" className="py-2 pr-3 text-left">All countries</th>
                  {MATERIALS.map((m) => <td key={m} className="py-2 pr-3 text-right tabular-nums">{formatGrams(table.totals[m])}</td>)}
                  <td className="py-2 text-right tabular-nums">{formatGrams(grandTotal(table))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" className={btn} onClick={() => downloadText(`packaging-by-country-${today}.csv`, tableToCsv(table))}>Download CSV</button>
            <span className="text-xs text-ink/60">Weights use your current product data. {formatGrams(grandTotal(table) / 1000)} kg in total.</span>
          </div>
        </div>
      )}
    </section>
  );
}

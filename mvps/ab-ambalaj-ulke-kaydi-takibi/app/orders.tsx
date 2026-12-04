"use client";
import { useState } from "react";
import { aggregate, dateRange, filterByPeriod, formatGrams, grandTotal, periodLabel, periodsOf, tableToCsv } from "@/lib/aggregate";
import { COLUMN_ROLES, parseOrders, type ColumnRole, type Columns, type OrderParse } from "@/lib/csv";
import { formatDate } from "@/lib/dates";
import { countryName } from "@/lib/rules";
import { MATERIALS, MATERIAL_LABEL, type AppState } from "@/lib/types";
import { downloadText } from "./download";
import { badge, btn, btnGhost, card, h2, input, label } from "./ui";

const ROLE_LABEL: Record<ColumnRole, string> = {
  country: "Delivery country",
  product: "Product (name or SKU)",
  quantity: "Quantity",
  order: "Order number",
  date: "Order date",
};

const EXAMPLE = "order_id,country,product,quantity\n1001,DE,Product A,2\n1002,FR,Product B,1\n1003,DE,Product B,1\n";

export function Orders({ state, update, today }: { state: AppState; update: (f: (s: AppState) => AppState) => void; today: string }) {
  const [result, setResult] = useState<(OrderParse & { file: string }) | null>(null);
  // The uploaded text is kept in memory only (not in localStorage) so the user can re-map columns.
  const [raw, setRaw] = useState<{ text: string; file: string } | null>(null);
  const periods = periodsOf(state.orders);
  const period = periods.includes(state.period ?? "") ? state.period ?? "" : "";
  const table = aggregate(filterByPeriod(state.orders, period), state.products);
  const range = dateRange(state.orders);

  const run = (text: string, file: string, override: Partial<Columns> = {}) => {
    const r = parseOrders(text, state.products, override);
    setResult({ ...r, file });
    if (!r.fatal && r.lines.length) update((s) => ({ ...s, orders: r.lines, ordersFile: file, period: "" }));
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const text = await f.text();
    setRaw({ text, file: f.name });
    run(text, f.name);
  };

  const remap = (role: ColumnRole, idx: number) => {
    if (!raw || !result) return;
    run(raw.text, raw.file, { ...result.columns, [role]: idx });
  };

  return (
    <section aria-labelledby="orders-h" className="space-y-4">
      <h2 id="orders-h" className={h2}>3. Packaging shipped per country</h2>
      <div className={card}>
        <p className="text-sm text-ink/80">
          Upload the order export from your shop or marketplace (CSV). It needs a <b>delivery country</b> column (code like DE or name like Germany) and a <b>product</b> column (name or SKU); quantity, order number and order date are used when present.
          Line-item exports work: extra items of an order take the country of its first row. A new upload replaces the previous one.
        </p>
        <p className="mt-1 text-sm text-ink/80">Tip: upload the orders of the period you are reporting, or pick the period below if your file has order dates.</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div>
            <label className={label} htmlFor="orders-file">Orders CSV file</label>
            <input id="orders-file" type="file" accept=".csv,text/csv,text/plain" onChange={onFile} disabled={!state.products.length} className="mt-1 block text-sm" />
          </div>
          <button type="button" className={btnGhost} onClick={() => downloadText("orders-example.csv", EXAMPLE)}>Example CSV</button>
          {state.orders.length > 0 && (
            <button type="button" className={btnGhost} onClick={() => { update((s) => ({ ...s, orders: [], ordersFile: "", period: "" })); setResult(null); setRaw(null); }}>Clear orders</button>
          )}
        </div>
        {!state.products.length && <p className="mt-2 text-sm text-ochre">Add your products first so order rows can be matched.</p>}
        {result && (
          <div role="status" className="mt-3 text-sm">
            {result.fatal ? <p className="text-clay">{result.fatal}</p> : (
              <p>{result.lines.length ? `Imported ${result.lines.length} order rows from ${result.file}.` : `No usable rows in ${result.file}; previous data kept.`}
                {result.errors.length > 0 && ` ${result.errors.length} rows skipped:`}</p>
            )}
            {result.outsideEu > 0 && (
              <p className="mt-1 text-ink/70">{result.outsideEu} {result.outsideEu === 1 ? "row was" : "rows were"} shipped outside the EU and not counted.</p>
            )}
            {result.errors.length > 0 && (
              <ul aria-label="Skipped rows" className="mt-1 max-h-40 list-disc overflow-auto pl-5 text-clay">
                {result.errors.map((er) => <li key={er.line}>Line {er.line}: {er.message}</li>)}
              </ul>
            )}
          </div>
        )}
        {raw && result && result.header.length > 0 && (
          <fieldset className="mt-4 rounded-lg border border-line p-3">
            <legend className="px-1 text-sm font-medium">Columns used from {raw.file}</legend>
            <p className="text-xs text-ink/60">Wrong column? Pick another one — the table updates right away.</p>
            <div className="mt-2 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {COLUMN_ROLES.map((role) => (
                <div key={role}>
                  <label className={label} htmlFor={`col-${role}`}>{ROLE_LABEL[role]}</label>
                  <select id={`col-${role}`} className={`${input} mt-1`} value={result.columns[role]} onChange={(e) => remap(role, Number(e.target.value))}>
                    <option value={-1}>{role === "country" || role === "product" ? "— choose —" : "— none —"}</option>
                    {result.header.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </fieldset>
        )}
        {!result && state.ordersFile && <p className="mt-3 text-sm text-ink/70">Showing {state.orders.length} order rows from {state.ordersFile}.</p>}
        {range && (
          <p className="mt-2 text-sm text-ink/70" data-testid="order-dates">
            Order dates in file: {formatDate(range.from)} – {formatDate(range.to)}
            {range.undated > 0 && ` (${range.undated} rows without a readable date)`}.
          </p>
        )}
      </div>

      {state.orders.length > 0 && (
        <div className={card}>
          {periods.length > 0 && (
            <div className="mb-3 max-w-xs">
              <label className={label} htmlFor="period">Reporting period</label>
              <select id="period" className={`${input} mt-1`} value={period} onChange={(e) => update((s) => ({ ...s, period: e.target.value }))}>
                <option value="">All dates</option>
                {periods.map((p) => <option key={p} value={p}>{periodLabel(p)}</option>)}
              </select>
            </div>
          )}
          {table.rows.length === 0 ? <p className="text-sm text-ink/70">No orders in {periodLabel(period)}.</p> : (<>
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
            <button type="button" className={btn} onClick={() => downloadText(`packaging-by-country-${period ? `${period}-` : ""}${today}.csv`, tableToCsv(table, { kg: true }))}>Download CSV</button>
            <span className="text-xs text-ink/60">
              {period ? `Orders in ${periodLabel(period)}. ` : "All orders in the file. "}Weights use your current product data. {formatGrams(grandTotal(table) / 1000)} kg in total. The download also has kg columns.
            </span>
          </div>
          </>)}
        </div>
      )}
    </section>
  );
}

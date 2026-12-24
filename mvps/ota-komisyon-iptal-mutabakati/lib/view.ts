import { normId } from "./parse";
import type { Category, ResultRow } from "./reconcile";

export const CATEGORY_ORDER: Category[] = ["suspect", "notInPms", "notOnInvoice", "matched"];

export type SortKey = "id" | "charged" | "expected" | "overpaid";
export type Sort = { by: SortKey; dir: "asc" | "desc" };

const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** The rows to show: filtered by result and reservation number, then sorted. Without a sort, suspects come first. */
export function viewRows(rows: ResultRow[], o: { category?: Category | "all"; query?: string; sort?: Sort | null }): ResultRow[] {
  const q = normId(o.query ?? "");
  const out = rows.filter((r) => (!o.category || o.category === "all" || r.category === o.category) && (!q || normId(r.id).includes(q)));
  const sort = o.sort;
  if (!sort) return out.sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));
  const sign = sort.dir === "asc" ? 1 : -1;
  const { by } = sort;
  if (by === "id") return out.sort((a, b) => sign * natural.compare(a.id, b.id));
  return out.sort((a, b) => {
    const x = a[by], y = b[by];
    if (x == null || y == null) return (x == null ? 1 : 0) - (y == null ? 1 : 0); // empty cells stay last
    return sign * (x - y);
  });
}

/** Clicking a column header: amounts start with the largest, a third click returns to the default order. */
export function nextSort(cur: Sort | null, by: SortKey): Sort | null {
  const first = by === "id" ? "asc" : "desc";
  if (cur?.by !== by) return { by, dir: first };
  return cur.dir === first ? { by, dir: first === "asc" ? "desc" : "asc" } : null;
}

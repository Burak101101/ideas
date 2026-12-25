import { normId } from "./parse";
import { totalOverpaid, type ResultRow } from "./reconcile";

/** Where a disputed line stands, as noted by the user. */
export type Mark = "open" | "disputed" | "credited" | "rejected";
export type Marks = Record<string, Mark>; // normalised reservation number -> mark; "open" is not stored

export const MARKS: Mark[] = ["open", "disputed", "credited", "rejected"];
export const MARK_LABEL: Record<Mark, string> = {
  open: "To do",
  disputed: "Disputed",
  credited: "Credited",
  rejected: "Rejected",
};

export function markOf(marks: Marks, id: string): Mark {
  const k = normId(id);
  return Object.hasOwn(marks, k) ? marks[k] : "open";
}

export function setMarks(marks: Marks, ids: string[], mark: Mark): Marks {
  const m = new Map(Object.entries(marks));
  for (const id of ids) if (mark === "open") m.delete(normId(id)); else m.set(normId(id), mark);
  return Object.fromEntries(m);
}

/** Puts back earlier marks, one per reservation number. */
export const restoreMarks = (marks: Marks, before: [string, Mark][]): Marks =>
  before.reduce((m, [id, mark]) => setMarks(m, [id], mark), marks);

/**
 * Changes a stored value starting from what is in storage now, so that changes made in another tab are kept.
 * When storage does not work, the change is applied to this tab's own value.
 */
export function updateStored<T>(
  storage: Pick<Storage, "getItem" | "setItem">, key: string, current: T, parse: (raw: string | null) => T, change: (value: T) => T,
): T {
  try {
    const next = change(parse(storage.getItem(key)));
    storage.setItem(key, JSON.stringify(next));
    return next;
  } catch {
    return change(current);
  }
}

/** Reads stored marks; anything that is not a known mark is dropped. */
export function parseMarks(raw: string | null): Marks {
  try {
    const o: unknown = JSON.parse(raw ?? "{}");
    if (!o || typeof o !== "object" || Array.isArray(o)) return {};
    return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "open" && MARKS.includes(v)));
  } catch {
    return {};
  }
}

/** Number of suspect lines and their overpaid amount for each mark. */
export function markTotals(rows: ResultRow[], marks: Marks): Record<Mark, { count: number; amount: number }> {
  const of = (m: Mark) => {
    const rs = rows.filter((r) => r.category === "suspect" && markOf(marks, r.id) === m);
    return { count: rs.length, amount: totalOverpaid(rs) };
  };
  return { open: of("open"), disputed: of("disputed"), credited: of("credited"), rejected: of("rejected") };
}

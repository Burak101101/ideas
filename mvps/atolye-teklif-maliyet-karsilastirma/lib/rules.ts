type Lines = {
  operations: { actualHours: number | null }[];
  materials: { actualCostCents: number | null }[];
};

/** True when the user has typed at least one real hour or cost into this job. */
export function hasActuals(q: Lines): boolean {
  return q.operations.some((o) => o.actualHours !== null) || q.materials.some((m) => m.actualCostCents !== null);
}

/** A job counts in the report only when every line has an actual value. */
export function isCompleteJob(q: Lines): boolean {
  const n = q.operations.length + q.materials.length;
  return n > 0 && q.operations.every((o) => o.actualHours !== null) && q.materials.every((m) => m.actualCostCents !== null);
}

const TRANSITIONS: Record<string, { to: string; label: string }[]> = {
  draft: [{ to: "sent", label: "Mark sent" }, { to: "won", label: "Mark won" }, { to: "lost", label: "Mark lost" }],
  sent: [{ to: "won", label: "Mark won" }, { to: "lost", label: "Mark lost" }, { to: "draft", label: "Back to draft" }],
  won: [{ to: "lost", label: "Mark lost" }, { to: "sent", label: "Back to sent" }],
  lost: [{ to: "won", label: "Mark won" }, { to: "sent", label: "Back to sent" }],
};

/**
 * Status moves the user may make. Once actuals are recorded on a won job its outcome is
 * locked: leaving "won" would let the quote be edited, which rebuilds the lines and would
 * throw the real hours away. The user must clear the actuals first.
 */
export function transitionsFor(status: string, actualsRecorded: boolean) {
  if (status === "won" && actualsRecorded) return [];
  return TRANSITIONS[status] ?? [];
}

export function editBlockReason(q: Lines & { status: string }): string | null {
  if (hasActuals(q)) return "This job has recorded actuals; clear them before editing the quote.";
  if (q.status === "won" || q.status === "lost") return "Won or lost quotes can’t be edited. Move it back to draft first.";
  return null;
}

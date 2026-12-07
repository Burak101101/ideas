export function parseDecimal(input: string | null | undefined): number | null {
  const s = String(input ?? "").trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** "$1,234.50", "4,10", "75" → integer cents. A comma followed by exactly 3 digits and a dot is a thousands separator. */
export function parseMoneyCents(input: string | null | undefined): number | null {
  let s = String(input ?? "").trim().replace(/^\$/, "").replace(/\s/g, "");
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
  const n = parseDecimal(s);
  return n === null ? null : Math.round(n * 100);
}

export type RawQuote = {
  customer: string;
  partName: string;
  quantity: string;
  marginPct: string;
  notes: string;
  operations: { machineId: string; description: string; setupHours: string; cycleHours: string }[];
  materials: { materialId: string; qtyPerPart: string }[];
};

export type QuoteInput = {
  customer: string;
  partName: string;
  quantity: number;
  marginPct: number;
  notes: string;
  operations: { machineId: number; description: string; setupHours: number; cycleHours: number }[];
  materials: { materialId: number; qtyPerPart: number }[];
};

export function parseQuoteInput(raw: RawQuote): { ok: true; value: QuoteInput } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const customer = (raw.customer ?? "").trim();
  if (!customer) errors.push("Customer is required.");
  const qty = parseDecimal(raw.quantity);
  if (qty === null || !Number.isInteger(qty) || qty < 1) errors.push("Quantity must be a whole number of at least 1.");
  const margin = parseDecimal(raw.marginPct);
  if (margin === null || margin > 1000) errors.push("Margin must be a number between 0 and 1000.");
  const blankOp = (o: RawQuote["operations"][number]) => !o.machineId && !String(o.setupHours ?? "").trim() && !String(o.cycleHours ?? "").trim();
  const ops = (raw.operations ?? []).filter((o) => !blankOp(o)).map((o, i) => {
    const machineId = Number(o.machineId);
    const setup = parseDecimal(o.setupHours || "0");
    const cycle = parseDecimal(o.cycleHours || "0");
    if (!Number.isInteger(machineId) || machineId < 1) errors.push(`Operation ${i + 1}: choose a machine.`);
    if (setup === null) errors.push(`Operation ${i + 1}: setup hours must be a number ≥ 0.`);
    if (cycle === null) errors.push(`Operation ${i + 1}: hours per part must be a number ≥ 0.`);
    return { machineId, description: (o.description ?? "").trim(), setupHours: setup ?? 0, cycleHours: cycle ?? 0 };
  });
  const mats = (raw.materials ?? []).filter((m) => String(m.qtyPerPart ?? "").trim() !== "").map((m, i) => {
    const materialId = Number(m.materialId);
    const q = parseDecimal(m.qtyPerPart);
    if (!Number.isInteger(materialId) || materialId < 1) errors.push(`Material ${i + 1}: choose a material.`);
    if (q === null) errors.push(`Material ${i + 1}: amount per part must be a number ≥ 0.`);
    return { materialId, qtyPerPart: q ?? 0 };
  });
  if (ops.length + mats.length === 0) errors.push("Add at least one operation or material line.");
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: { customer, partName: (raw.partName ?? "").trim(), quantity: qty!, marginPct: margin!, notes: (raw.notes ?? "").trim(), operations: ops, materials: mats },
  };
}

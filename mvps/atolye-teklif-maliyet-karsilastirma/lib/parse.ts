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

export const LIMITS = { customer: 120, partName: 120, customerContact: 300, notes: 2000, description: 80 } as const;

export type RawQuote = {
  customer: string;
  partName: string;
  quantity: string;
  marginPct: string;
  notes: string;
  customerContact?: string;
  operations: { machineId: string; description: string; setupHours: string; cycleHours: string }[];
  materials: { materialId: string; qtyPerPart: string }[];
};

export type QuoteInput = {
  customer: string;
  partName: string;
  quantity: number;
  marginPct: number;
  notes: string;
  customerContact: string;
  operations: { machineId: number; description: string; setupHours: number; cycleHours: number }[];
  materials: { materialId: number; qtyPerPart: number }[];
};

export function parseQuoteInput(raw: RawQuote): { ok: true; value: QuoteInput } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const customer = (raw.customer ?? "").trim();
  if (!customer) errors.push("Customer is required.");
  const partName = (raw.partName ?? "").trim();
  const notes = (raw.notes ?? "").trim();
  const customerContact = (raw.customerContact ?? "").trim();
  if (customer.length > LIMITS.customer) errors.push(`Customer is too long (max ${LIMITS.customer} characters).`);
  if (partName.length > LIMITS.partName) errors.push(`Part / drawing no. is too long (max ${LIMITS.partName} characters).`);
  if (customerContact.length > LIMITS.customerContact) errors.push(`Customer address / contact is too long (max ${LIMITS.customerContact} characters).`);
  if (notes.length > LIMITS.notes) errors.push(`Notes are too long (max ${LIMITS.notes} characters).`);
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
    if (setup !== null && cycle !== null && setup + cycle <= 0) errors.push(`Operation ${i + 1}: enter setup hours or hours per part.`);
    const description = (o.description ?? "").trim();
    if (description.length > LIMITS.description) errors.push(`Operation ${i + 1}: description is too long (max ${LIMITS.description} characters).`);
    return { machineId, description, setupHours: setup ?? 0, cycleHours: cycle ?? 0 };
  });
  const blankMat = (m: RawQuote["materials"][number]) => !m.materialId && String(m.qtyPerPart ?? "").trim() === "";
  const mats = (raw.materials ?? []).filter((m) => !blankMat(m)).map((m, i) => {
    const materialId = Number(m.materialId);
    const rawQty = String(m.qtyPerPart ?? "").trim();
    const q = parseDecimal(rawQty);
    if (!Number.isInteger(materialId) || materialId < 1) errors.push(`Material ${i + 1}: choose a material.`);
    if (rawQty === "") errors.push(`Material ${i + 1}: enter the amount per part.`);
    else if (q === null) errors.push(`Material ${i + 1}: amount per part must be a number ≥ 0.`);
    else if (q <= 0) errors.push(`Material ${i + 1}: amount per part must be greater than 0.`);
    return { materialId, qtyPerPart: q ?? 0 };
  });
  if (ops.length + mats.length === 0) errors.push("Add at least one operation or material line.");
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: { customer, partName, quantity: qty!, marginPct: margin!, notes, customerContact, operations: ops, materials: mats },
  };
}

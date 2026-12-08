import { describe, it, expect } from "vitest";
import { parseDecimal, parseMoneyCents, parseQuoteInput } from "@/lib/parse";

describe("parseDecimal", () => {
  it("accepts dot and comma decimals", () => {
    expect(parseDecimal("0.25")).toBe(0.25);
    expect(parseDecimal("0,25")).toBe(0.25);
    expect(parseDecimal(" 12 ")).toBe(12);
  });
  it("rejects empty, negative and junk", () => {
    expect(parseDecimal("")).toBeNull();
    expect(parseDecimal("-1")).toBeNull();
    expect(parseDecimal("abc")).toBeNull();
    expect(parseDecimal("1.2.3")).toBeNull();
  });
});

describe("parseMoneyCents", () => {
  it("converts to integer cents", () => {
    expect(parseMoneyCents("75")).toBe(7500);
    expect(parseMoneyCents("4,10")).toBe(410);
    expect(parseMoneyCents("$12.345")).toBe(1235);
    expect(parseMoneyCents("1,234.50")).toBe(123450);
  });
  it("rejects invalid values", () => {
    expect(parseMoneyCents("")).toBeNull();
    expect(parseMoneyCents("x")).toBeNull();
  });
});

describe("parseQuoteInput", () => {
  const base = {
    customer: "Acme Pumps",
    partName: "Bracket",
    quantity: "100",
    marginPct: "20",
    notes: "",
    operations: [{ machineId: "1", description: "Mill", setupHours: "1", cycleHours: "0,25" }],
    materials: [{ materialId: "2", qtyPerPart: "0.5" }],
  };
  it("parses a valid quote", () => {
    const r = parseQuoteInput(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.quantity).toBe(100);
      expect(r.value.operations[0]).toMatchObject({ machineId: 1, setupHours: 1, cycleHours: 0.25 });
      expect(r.value.materials[0]).toMatchObject({ materialId: 2, qtyPerPart: 0.5 });
    }
  });
  it("requires a customer, whole positive quantity and at least one line", () => {
    const r = parseQuoteInput({ ...base, customer: " ", quantity: "2.5", operations: [], materials: [] });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors).toEqual(expect.arrayContaining([
        "Customer is required.",
        "Quantity must be a whole number of at least 1.",
        "Add at least one operation or material line.",
      ]));
    }
  });
  it("reports which line is invalid", () => {
    const r = parseQuoteInput({ ...base, operations: [{ machineId: "", description: "", setupHours: "x", cycleHours: "1" }] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.join(" ")).toMatch(/Operation 1/);
  });
  it("skips blank lines left in the form", () => {
    const r = parseQuoteInput({
      ...base,
      operations: [...base.operations, { machineId: "", description: "", setupHours: "", cycleHours: "" }],
      materials: [{ materialId: "", qtyPerPart: " " }],
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.operations).toHaveLength(1);
      expect(r.value.materials).toHaveLength(0);
    }
  });
  it("rejects an operation with a machine but no time (Ö1)", () => {
    const r = parseQuoteInput({ ...base, operations: [{ machineId: "1", description: "", setupHours: "", cycleHours: "" }] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toContain("Operation 1: enter setup hours or hours per part.");
    const z = parseQuoteInput({ ...base, operations: [{ machineId: "1", description: "", setupHours: "0", cycleHours: "0" }] });
    expect(z.ok).toBe(false);
  });
  it("still accepts setup-only or cycle-only operations", () => {
    expect(parseQuoteInput({ ...base, operations: [{ machineId: "1", description: "", setupHours: "2", cycleHours: "" }] }).ok).toBe(true);
    expect(parseQuoteInput({ ...base, operations: [{ machineId: "1", description: "", setupHours: "", cycleHours: "0.1" }] }).ok).toBe(true);
  });
  it("rejects a chosen material with an empty or zero amount instead of dropping it (Ö1)", () => {
    const r = parseQuoteInput({ ...base, materials: [{ materialId: "2", qtyPerPart: "" }] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toContain("Material 1: enter the amount per part.");
    const z = parseQuoteInput({ ...base, materials: [{ materialId: "2", qtyPerPart: "0" }] });
    expect(z.ok).toBe(false);
    if (!z.ok) expect(z.errors).toContain("Material 1: amount per part must be greater than 0.");
  });
  it("limits text lengths (Y4)", () => {
    const r = parseQuoteInput({ ...base, customer: "x".repeat(121), partName: "p".repeat(121), notes: "n".repeat(2001), customerContact: "c".repeat(301) });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors).toContain("Customer is too long (max 120 characters).");
      expect(r.errors).toContain("Part / drawing no. is too long (max 120 characters).");
      expect(r.errors).toContain("Notes are too long (max 2000 characters).");
      expect(r.errors).toContain("Customer address / contact is too long (max 300 characters).");
    }
  });
  it("keeps the customer address / contact (Y2)", () => {
    const r = parseQuoteInput({ ...base, customerContact: "  Attn: J. Doe\n12 Mill Rd  " });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.customerContact).toBe("Attn: J. Doe\n12 Mill Rd");
  });
});

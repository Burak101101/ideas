import { describe, expect, it } from "vitest";
import { cell, claimCsv, csvFileName, CSV_HEADER } from "../lib/csv";
import { base, item, pay, rec } from "./helpers";

const table = (csv: string) => {
  const lines = csv.trim().split("\r\n");
  return lines.slice(lines.indexOf(CSV_HEADER.map(cell).join(",")));
};

describe("csv", () => {
  it("one row per item plus header and total (acceptance 5)", () => {
    const c = base({ items: [item("Roof", 20000, 5000), item("Fence, wood", 4000, 1000)],
      payments: [pay("p", "2026-08-15", 15000, ["Roof"])], receipts: [rec("Shingles", 18000, ["Roof"])] });
    const lines = table(claimCsv(c));
    expect(lines).toHaveLength(4);
    expect(lines[1]).toBe("Roof,structure,20000.00,5000.00,15000.00,18000.00,3000.00,2026-09-01 Shingles 18000.00");
    expect(lines[2].startsWith('"Fence, wood"')).toBe(true);
    expect(lines[3]).toBe("TOTAL,,24000.00,6000.00,15000.00,18000.00,3000.00,");
  });
  it("starts with the claim identification block (review Ö1)", () => {
    const c = base({ insurer: "Acme Mutual", policyNumber: "HO-123", claimNumber: "CL-9", insuredName: "Jo Lee",
      propertyAddress: "12 Oak St, Ames, IA", contact: "jo@example.com" });
    const csv = claimCsv(c);
    const head = csv.split("\r\n\r\n")[0].split("\r\n");
    expect(head).toContain("Insurer,Acme Mutual");
    expect(head).toContain("Policy number,HO-123");
    expect(head).toContain("Claim number,CL-9");
    expect(head).toContain("Insured,Jo Lee");
    expect(head).toContain('Property address,"12 Oak St, Ames, IA"');
    expect(head).toContain("Contact,jo@example.com");
    expect(head).toContain("Date of loss,2026-07-01");
  });
  it("neutralises formulas", () => {
    expect(cell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`);
    expect(cell('say "hi"')).toBe('"say ""hi"""');
  });
  it("file name", () => expect(csvFileName(base({ name: "12 Oak St." }))).toBe("depreciation-claim-12-oak-st.csv"));
});

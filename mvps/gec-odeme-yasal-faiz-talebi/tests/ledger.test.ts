import { describe, it, expect } from "vitest";
import { summarizeByClient, toCSV, parseMoney, formatGBP } from "../lib/ledger";
import type { Invoice, RateChange } from "../lib/late";

const FLAT: RateChange[] = [{ from: "2000-01-01", rate: 4 }];
const base: Invoice = {
  id: "a", client: "Acme Ltd", number: "INV-1", amountPence: 150000,
  issueDate: "2026-09-01", dueDate: "2026-10-01", paidDate: null,
};

describe("money", () => {
  it("parses pounds to pence and formats", () => {
    expect(parseMoney("1,500")).toBe(150000);
    expect(parseMoney("£12,000.5")).toBe(1200050);
    expect(parseMoney("abc")).toBeNull();
    expect(parseMoney("0")).toBeNull();
    expect(parseMoney("-5")).toBeNull();
    expect(formatGBP(150000)).toBe("£1,500.00");
    expect(formatGBP(2959)).toBe("£29.59");
  });
});

describe("summarizeByClient", () => {
  it("sums principal, interest, compensation per client and tracks longest delay", () => {
    const invs: Invoice[] = [
      base,
      { ...base, id: "b", number: "INV-2", amountPence: 50000, dueDate: "2026-11-15" },
      { ...base, id: "c", client: "Other plc", number: "X-1", amountPence: 20000, dueDate: "2026-12-31" },
    ];
    const s = summarizeByClient(invs, "2026-11-30", FLAT);
    const acme = s.find((r) => r.client === "Acme Ltd")!;
    expect(acme.invoiceCount).toBe(2);
    expect(acme.overduePrincipalPence).toBe(200000);
    // INV-2: 500 * .12 * 15/365 = 2.4657 → 247
    expect(acme.interestPence).toBe(2959 + 247);
    expect(acme.compensationPence).toBe(7000 + 4000);
    expect(acme.longestDelayDays).toBe(60);
    const other = s.find((r) => r.client === "Other plc")!;
    expect(other.overduePrincipalPence).toBe(0);
    expect(other.longestDelayDays).toBe(0);
    // sorted by total claim desc
    expect(s[0].client).toBe("Acme Ltd");
  });

  it("groups client names case/space-insensitively", () => {
    const s = summarizeByClient([base, { ...base, id: "z", client: "  acme ltd " }], "2026-11-30", FLAT);
    expect(s).toHaveLength(1);
  });

  it("paid invoice stops counting as overdue principal but keeps its frozen claim", () => {
    const s = summarizeByClient([{ ...base, paidDate: "2026-10-31" }], "2026-12-30", FLAT);
    expect(s[0].overduePrincipalPence).toBe(0);
    // 1500*.12*30/365 = 14.79
    expect(s[0].interestPence).toBe(1479);
    expect(s[0].compensationPence).toBe(7000);
  });
});

describe("toCSV", () => {
  it("has a header and one row per invoice with interest/compensation columns, escaped", () => {
    const csv = toCSV([base, { ...base, id: "q", client: 'Big, "Co"', number: "7" }], "2026-11-30", FLAT);
    const lines = csv.trim().split("\n");
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain("interest_gbp");
    expect(lines[0]).toContain("compensation_gbp");
    expect(lines[1]).toContain("29.59");
    expect(lines[1]).toContain("70.00");
    expect(lines[2].startsWith('"Big, ""Co"""')).toBe(true);
  });
  it("neutralises spreadsheet formulas in text cells", () => {
    const csv = toCSV([{ ...base, client: "=HYPERLINK(1)" }], "2026-11-30", FLAT);
    expect(csv.split("\n")[1].startsWith("'=HYPERLINK")).toBe(true);
  });
});

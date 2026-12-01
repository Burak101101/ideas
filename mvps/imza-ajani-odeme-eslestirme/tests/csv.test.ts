import { describe, expect, it } from "vitest";
import { buildPayments, guessMapping, parseCsv } from "@/lib/csv";

describe("parseCsv", () => {
  it("handles quotes, escaped quotes, CRLF and blank lines", () => {
    const t = 'Date,Description,Amount\r\n11/03/2026,"ACME TITLE, LLC ""ACH""",150.00\r\n\r\n11/04/2026,Coffee,-4.50\n';
    expect(parseCsv(t)).toEqual([
      ["Date", "Description", "Amount"],
      ["11/03/2026", 'ACME TITLE, LLC "ACH"', "150.00"],
      ["11/04/2026", "Coffee", "-4.50"],
    ]);
  });
  it("detects semicolon and tab delimiters and strips BOM", () => {
    expect(parseCsv("﻿a;b;c\n1;2;3")).toEqual([["a", "b", "c"], ["1", "2", "3"]]);
    expect(parseCsv("a\tb\n1\t2")).toEqual([["a", "b"], ["1", "2"]]);
  });
  it("keeps newlines inside quoted fields", () => {
    expect(parseCsv('a,b\n"x\ny",2')).toEqual([["a", "b"], ["x\ny", "2"]]);
  });
});

describe("guessMapping", () => {
  it("finds date/description/amount columns by header", () => {
    expect(guessMapping(["Posting Date", "Details", "Amount", "Balance"])).toEqual({ date: 0, description: 1, amount: 2, credit: -1 });
    expect(guessMapping(["Date", "Memo", "Debit", "Credit"])).toEqual({ date: 0, description: 1, amount: -1, credit: 3 });
  });
});

describe("buildPayments", () => {
  const rows = [
    ["Date", "Description", "Amount"],
    ["11/03/2026", "ACH ACME TITLE", "150.00"],
    ["11/04/2026", "Gas station", "-40.00"],
    ["11/05/2026", "Zelle from Coastal Closings", "250.00"],
  ];
  it("keeps only incoming (positive) rows", () => {
    const r = buildPayments(rows, { date: 0, description: 1, amount: 2, credit: -1 }, true);
    expect(r.payments.map((p) => [p.date, p.description, p.amountCents])).toEqual([
      ["2026-11-03", "ACH ACME TITLE", 15000],
      ["2026-11-05", "Zelle from Coastal Closings", 25000],
    ]);
    expect(r.outgoing).toBe(1);
    expect(r.invalid).toEqual([]);
  });
  it("uses a credit column when given and skips empty credits", () => {
    const r = buildPayments(
      [["Date", "Memo", "Debit", "Credit"], ["2026-11-03", "Deposit", "", "95.00"], ["2026-11-04", "Fee", "5.00", ""]],
      { date: 0, description: 1, amount: -1, credit: 3 },
      true,
    );
    expect(r.payments).toHaveLength(1);
    expect(r.payments[0].amountCents).toBe(9500);
    expect(r.outgoing).toBe(1);
  });
  it("reports invalid rows with their line number and no header mode", () => {
    const r = buildPayments([["bad", "x", "10"], ["2026-11-03", "ok", "abc"], ["2026-11-03", "ok", "10"]], { date: 0, description: 1, amount: 2, credit: -1 }, false);
    expect(r.payments).toHaveLength(1);
    expect(r.invalid).toEqual([1, 2]);
  });
});

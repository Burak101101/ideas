import { describe, expect, it } from "vitest";
import { detectColumns, parseDonationDate, parseDonations, readHeader } from "@/lib/csv";

describe("parseDonationDate", () => {
  it("reads ISO and US dates", () => {
    expect(parseDonationDate("2026-03-05")).toBe("2026-03-05");
    expect(parseDonationDate("2026-03-05T14:22:00Z")).toBe("2026-03-05");
    expect(parseDonationDate("2026/3/5")).toBe("2026-03-05");
    expect(parseDonationDate("3/5/2026")).toBe("2026-03-05");
    expect(parseDonationDate("12/31/2025 11:59 PM")).toBe("2025-12-31");
  });
  it("reads month-name dates (Y3)", () => {
    expect(parseDonationDate("Nov 3, 2026")).toBe("2026-11-03");
    expect(parseDonationDate("November 3, 2026 2:15 PM")).toBe("2026-11-03");
    expect(parseDonationDate("Sept 30 2026")).toBe("2026-09-30");
    expect(parseDonationDate("3 Nov 2026")).toBe("2026-11-03");
    expect(parseDonationDate("03-Nov-2026")).toBe("2026-11-03");
    expect(parseDonationDate("Feb 30, 2026")).toBeNull();
    expect(parseDonationDate("Foo 3, 2026")).toBeNull();
  });
  it("rejects invalid dates", () => {
    expect(parseDonationDate("13/1/2026")).toBeNull();
    expect(parseDonationDate("2026-02-30")).toBeNull();
    expect(parseDonationDate("05.03.2026")).toBeNull();
    expect(parseDonationDate("")).toBeNull();
  });
});

describe("detectColumns", () => {
  it("finds typical donation export headers", () => {
    const h = ["Transaction ID", "Donation Date", "Donor Name", "Gross Amount", "Processing Fee", "Billing State", "Country"];
    expect(detectColumns(h)).toEqual({ date: 1, amount: 3, state: 5 });
  });
  it("prefers donor state over shipping state and ignores fee/net columns", () => {
    const h = ["date", "net amount", "fee", "amount", "shipping state", "donor state"];
    expect(detectColumns(h)).toEqual({ date: 0, amount: 3, state: 5 });
  });
  it("returns -1 when nothing fits", () => {
    expect(detectColumns(["a", "b"])).toEqual({ date: -1, amount: -1, state: -1 });
  });
});

describe("parseDonations", () => {
  const csv = [
    "Date,Amount,State,Note",
    "2026-01-05,$100.00,CT,",
    '1/6/2026,"$1,250.50",Connecticut,big',
    "2026-01-07,25,ny,",
    "2026-01-08,10,ON,canada",
    "2026-01-09,,CA,",
    "bad,5,CA,",
    "2026-01-10,-20,CA,refund",
    "2026-01-11,5,,",
    "",
  ].join("\n");

  it("parses valid rows and reports bad ones with line numbers", () => {
    const r = parseDonations(csv);
    expect(r.fatal).toBeNull();
    expect(r.donations).toEqual([
      { date: "2026-01-05", cents: 10000, state: "CT" },
      { date: "2026-01-06", cents: 125050, state: "CT" },
      { date: "2026-01-07", cents: 2500, state: "NY" },
    ]);
    expect(r.errors.map((e) => e.line)).toEqual([5, 6, 7, 8, 9]);
    expect(r.errors[0].message).toContain("not a US state");
    expect(r.errors[3].message).toContain("refund");
    expect(r.nonUs).toBe(2);
  });

  it("uses an override mapping", () => {
    const text = "when,how much,where\n2026-02-01,50,PA\n";
    expect(parseDonations(text).fatal).toMatch(/Choose a column/);
    const r = parseDonations(text, { date: 0, amount: 1, state: 2 });
    expect(r.donations).toEqual([{ date: "2026-02-01", cents: 5000, state: "PA" }]);
  });

  it("rejects using one column twice", () => {
    expect(parseDonations("Date,Amount,State\n2026-01-01,5,CT\n", { amount: 0 }).fatal).toMatch(/twice/);
  });

  it("handles semicolons, BOM and empty files", () => {
    expect(parseDonations("﻿Date;Amount;State\n2026-01-01;5;CT\n").donations).toHaveLength(1);
    expect(parseDonations("Date,Amount,State\n").fatal).toMatch(/no data rows/);
    expect(readHeader("A,B\n1,2")).toEqual(["A", "B"]);
  });
});

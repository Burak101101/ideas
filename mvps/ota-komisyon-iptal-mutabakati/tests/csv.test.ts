import { describe, expect, it } from "vitest";
import { notCsvReason, parseCsv, toCsv } from "@/lib/csv";

describe("parseCsv", () => {
  it("parses quoted fields, escaped quotes and CRLF", () => {
    const t = parseCsv('\uFEFFa,b\r\n"x, y","say ""hi"""\r\n\r\n1,2');
    expect(t.headers).toEqual(["a", "b"]);
    expect(t.rows).toEqual([["x, y", 'say "hi"'], ["1", "2"]]);
  });
  it("detects semicolon and tab delimiters", () => {
    expect(parseCsv("a;b\n1,5;2").rows).toEqual([["1,5", "2"]]);
    expect(parseCsv("a\tb\n1\t2").rows).toEqual([["1", "2"]]);
  });
  it("handles a quoted newline", () => {
    expect(parseCsv('a,b\n"line1\nline2",x').rows).toEqual([["line1\nline2", "x"]]);
  });
});

describe("toCsv", () => {
  it("quotes values with commas and quotes", () => {
    expect(toCsv([["a", 'b"c'], ["1,2", 3]])).toBe('a,"b""c"\r\n"1,2",3\r\n');
  });
});

describe("notCsvReason (Y1)", () => {
  it("rejects PDF and spreadsheet files with a hint", () => {
    expect(notCsvReason("invoice.pdf", "%PDF-1.7\n...")).toMatch(/PDF/);
    expect(notCsvReason("x.csv", "%PDF-1.4 binary")).toMatch(/PDF/);
    expect(notCsvReason("invoice.xlsx", "PK\u0003\u0004....")).toMatch(/Excel|spreadsheet/);
    expect(notCsvReason("data.bin", "ab\u0000cd")).toMatch(/CSV/);
  });
  it("accepts text CSV files", () => {
    expect(notCsvReason("invoice.csv", "a,b\n1,2")).toBeNull();
    expect(notCsvReason("export.txt", "a;b\n1;2")).toBeNull();
  });
});

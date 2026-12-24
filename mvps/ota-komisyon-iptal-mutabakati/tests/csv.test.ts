import { describe, expect, it } from "vitest";
import { decodeCsv, notCsvReason, parseCsv, parseRecords, toCsv, toTable, repeatedRows } from "@/lib/csv";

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

describe("toCsv formula escaping (K1)", () => {
  const cell = (s: string | number) => parseCsv("h\r\n" + toCsv([[s]])).rows[0][0];
  it("neutralises cells that a spreadsheet would run as a formula", () => {
    expect(toCsv([['=HYPERLINK("http://example.invalid","x")']])).toBe('"\'=HYPERLINK(""http://example.invalid"",""x"")"\r\n');
    for (const s of ["=1+1", "+SUM(1+1)", "-1+1", "@SUM(A1)", " =1+1", "\t=1+1", "\r=1+1", "\uFF1D1+1"])
      expect(toCsv([[s]]).replace(/^"/, "").startsWith("'"), JSON.stringify(s)).toBe(true);
  });
  it("leaves plain negative numbers and ordinary text alone", () => {
    expect(toCsv([["-5.00", -3, "BK-1", "a=b"]])).toBe("-5.00,-3,BK-1,a=b\r\n");
    expect(cell("BK-1")).toBe("BK-1");
  });
  it("quotes semicolons and tabs so a formula cannot start a new cell in other locales", () => {
    expect(toCsv([["x;=1+1", "y\t=1+1"]])).toBe('"x;=1+1","y\t=1+1"\r\n');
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

describe("decodeCsv (Ö2)", () => {
  const bytes = (s: string, e: BufferEncoding) => new Uint8Array(Buffer.from(s, e));
  it("reads UTF-8", () => expect(decodeCsv(bytes("a\nİptal", "utf8"))).toEqual({ text: "a\nİptal", encoding: "utf-8" }));
  it("falls back to Windows-1254", () => {
    expect(decodeCsv(bytes("a\n\xDDptal;Kald\xFD;\xDE\xF0\xFC", "latin1"))).toEqual({ text: "a\nİptal;Kaldı;Şğü", encoding: "windows-1254" });
  });
  it("reads UTF-16 with a byte order mark", () => {
    expect(decodeCsv(bytes("\uFEFFa\tİ", "utf16le"))).toEqual({ text: "a\tİ", encoding: "utf-16" });
    expect(decodeCsv(new Uint8Array([0xfe, 0xff, 0, 0x61])).text).toBe("a");
  });
  it("keeps UTF-8 when only one byte is damaged", () => {
    const b = bytes("İptal,Çıkış,?", "utf8"); b[b.length - 1] = 0xff;
    expect(decodeCsv(b).text).toBe("İptal,Çıkış,\uFFFD");
  });
  it("does not reject a Turkish Windows-1254 file, but still rejects binary content", () => {
    const tr = decodeCsv(bytes("\xDD\xDE\xD0;".repeat(20) + "\n1;2", "latin1")).text;
    expect(notCsvReason("a.csv", tr)).toBeNull();
    expect(notCsvReason("a.csv", decodeCsv(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0])).text)).toMatch(/Excel/);
    expect(notCsvReason("a.csv", decodeCsv(new Uint8Array([0x89, 0x50, 0, 1, 2, 0xff])).text)).toMatch(/not a text CSV/);
  });
});

describe("header rows (Y3, Y4)", () => {
  it("finds the delimiter after a title line", () => {
    expect(parseRecords("Commission invoice\n\nRef;In;Out\n1;2;3")).toEqual([["Commission invoice"], ["Ref", "In", "Out"], ["1", "2", "3"]]);
  });
  it("uses the chosen row as the header", () => {
    expect(toTable([["x"], ["a", "b"], ["1", "2"]], 1)).toEqual({ headers: ["a", "b"], rows: [["1", "2"]], repeated: [] });
  });
  it("tells repeated and unnamed columns apart", () => {
    const t = toTable([["Amount", "Amount", "Amount (2)", "", ""], ["1", "2", "3", "4", ""]]);
    expect(t.headers).toEqual(["Amount", "Amount (3)", "Amount (2)", "Column 4", ""]);
    expect(t.repeated).toEqual(["Amount"]);
  });
});

describe("repeatedRows", () => {
  it("counts rows that are the same in every column as an earlier one", () => {
    expect(repeatedRows([["1", "a"], ["1", "b"], ["1", "a"], ["1", "a"]])).toBe(2);
    expect(repeatedRows([["1", "a,b"], ["1,a", "b"]])).toBe(0);
  });
});

import { describe, expect, it } from "vitest";
import { parseCsv, toCsv } from "@/lib/csv";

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

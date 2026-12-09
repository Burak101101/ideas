import { describe, it, expect } from "vitest";
import { parseCsv, parseMassKg, parseDate } from "@/lib/csv";

describe("parseMassKg", () => {
  it("accepts integers and decimals with dot or comma", () => {
    expect(parseMassKg("1200")).toBe(1_200_000);
    expect(parseMassKg("12.5")).toBe(12_500);
    expect(parseMassKg("12,5")).toBe(12_500);
  });
  it("accepts thousands separators when both kinds appear", () => {
    expect(parseMassKg("1.234,5")).toBe(1_234_500);
    expect(parseMassKg("1,234.5")).toBe(1_234_500);
    expect(parseMassKg("1 234")).toBe(1_234_000);
    expect(parseMassKg("1,234,567")).toBe(1_234_567_000);
  });
  it("rejects zero, negative and garbage", () => {
    expect(parseMassKg("0")).toBeNull();
    expect(parseMassKg("-5")).toBeNull();
    expect(parseMassKg("abc")).toBeNull();
    expect(parseMassKg("")).toBeNull();
  });
});

describe("parseDate", () => {
  it("accepts ISO, dd.mm.yyyy and dd/mm/yyyy", () => {
    expect(parseDate("2026-03-04")).toBe("2026-03-04");
    expect(parseDate("4.3.2026")).toBe("2026-03-04");
    expect(parseDate("04/03/2026")).toBe("2026-03-04");
  });
  it("rejects impossible dates", () => {
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("13/13/2026")).toBeNull();
    expect(parseDate("yesterday")).toBeNull();
  });
});

describe("parseCsv", () => {
  const sample = [
    "date,declaration_no,cn_code,net_mass_kg,broker",
    "2026-01-15,26DE001,7318 15 90,1200,Alpha Customs",
    "2026-02-10,26DE002,7601 10 00,800,Beta Freight",
    "2026-02-10,26DE003,0901 21 00,300,Beta Freight",
  ].join("\n");

  it("parses rows with a header", () => {
    const r = parseCsv(sample, 2026);
    expect(r.errors).toEqual([]);
    expect(r.rows).toHaveLength(3);
    expect(r.rows[0]).toEqual({ line: 2, date: "2026-01-15", declarationNo: "26DE001", cnCode: "73181590", massG: 1_200_000, broker: "Alpha Customs" });
  });

  it("handles semicolon files with decimal comma, BOM, quoted fields and CRLF", () => {
    const text = "﻿Datum;Declaration No;CN code;Net mass (kg);Broker\r\n05.03.2026;\"X;1\";2523 29 00;1.500,25;\"Gamma \"\"GmbH\"\"\"\r\n";
    const r = parseCsv(text, 2026);
    expect(r.errors).toEqual([]);
    expect(r.rows[0]).toMatchObject({ date: "2026-03-05", declarationNo: "X;1", cnCode: "25232900", massG: 1_500_250, broker: 'Gamma "GmbH"' });
  });

  it("recognises column order from header names", () => {
    const text = "Broker,Net mass kg,CN,Date,MRN\nDelta,50,7308,2026-04-01,ABC";
    const r = parseCsv(text, 2026);
    expect(r.rows[0]).toMatchObject({ broker: "Delta", massG: 50_000, cnCode: "7308", date: "2026-04-01", declarationNo: "ABC" });
  });

  it("reports line errors and rows outside the selected year", () => {
    const text = [
      "date,declaration_no,cn_code,net_mass_kg,broker",
      "2025-12-31,A,7318,10,X",
      "2026-01-02,B,73X8,10,X",
      "2026-01-03,C,7318,-1,X",
      "2026-01-04,D,7318,10,X",
      "",
    ].join("\n");
    const r = parseCsv(text, 2026);
    expect(r.rows.map((x) => x.declarationNo)).toEqual(["D"]);
    expect(r.errors).toEqual([
      "Line 2: date 2025-12-31 is not in 2026",
      "Line 3: invalid CN code \"73X8\"",
      "Line 4: invalid net mass \"-1\"",
    ]);
  });

  it("fails clearly when required columns are missing", () => {
    const r = parseCsv("foo,bar\n1,2", 2026);
    expect(r.rows).toEqual([]);
    expect(r.fatal).toMatch(/missing column/i);
  });
});

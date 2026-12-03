import { describe, expect, it } from "vitest";
import { parseCsv, parseOrders, normalizeCountry } from "@/lib/csv";
import type { Product } from "@/lib/types";

const A: Product = { id: "a", name: "Product A", sku: "SKU-A", grams: { paper: 120, plastic: 10, glass: 0, metal: 0 } };
const B: Product = { id: "b", name: "Product B", sku: "", grams: { paper: 0, plastic: 0, glass: 300, metal: 0 } };

describe("parseCsv", () => {
  it("handles BOM, quotes, semicolons and CRLF", () => {
    expect(parseCsv('﻿a;b\r\n"x;1";"he said ""hi"""\r\n')).toEqual([["a", "b"], ["x;1", 'he said "hi"']]);
  });
  it("handles tabs and skips blank lines", () => {
    expect(parseCsv("a\tb\n\n1\t2\n")).toEqual([["a", "b"], ["1", "2"]]);
  });
});

describe("normalizeCountry", () => {
  it("accepts ISO codes and English names", () => {
    expect(normalizeCountry(" de ")).toBe("DE");
    expect(normalizeCountry("Germany")).toBe("DE");
    expect(normalizeCountry("france")).toBe("FR");
    expect(normalizeCountry("GR")).toBe("GR");
    expect(normalizeCountry("Atlantis")).toBeNull();
  });
});

describe("parseOrders", () => {
  it("parses the acceptance example", () => {
    const r = parseOrders("country,product,quantity\nDE,Product A,2\nFR,Product B,1\nDE,Product B,1\n", [A, B]);
    expect(r.errors).toEqual([]);
    expect(r.lines).toEqual([
      { country: "DE", productId: "a", quantity: 2 },
      { country: "FR", productId: "b", quantity: 1 },
      { country: "DE", productId: "b", quantity: 1 },
    ]);
  });

  it("matches SKU, ignores case, defaults quantity to 1 and finds columns by header names", () => {
    const r = parseOrders("Order;Qty;Ship country;Item\n1001;;Germany;sku-a\n1002;3;IT;product b\n", [A, B]);
    expect(r.errors).toEqual([]);
    expect(r.lines).toEqual([
      { country: "DE", productId: "a", quantity: 1 },
      { country: "IT", productId: "b", quantity: 3 },
    ]);
  });

  it("reports bad rows with their file line number and keeps good ones", () => {
    const r = parseOrders("country,product,quantity\nDE,Product A,2\n\nZZZ,Product A,1\nDE,Unknown,1\nDE,Product A,-1\nDE,Product A,1.5\n", [A, B]);
    expect(r.lines).toHaveLength(1);
    expect(r.errors.map((e) => e.line)).toEqual([4, 5, 6, 7]);
    expect(r.errors[1].message).toContain("Unknown");
  });

  it("errors when required columns are missing", () => {
    const r = parseOrders("foo,bar\n1,2\n", [A]);
    expect(r.lines).toEqual([]);
    expect(r.fatal).toMatch(/country/i);
  });

  it("errors on empty file", () => {
    expect(parseOrders("", [A]).fatal).toBeTruthy();
  });
});

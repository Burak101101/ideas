import { describe, expect, it } from "vitest";
import { detectColumns, isKnownNonEu, normalizeCountry, parseCsv, parseOrderDate, parseOrders } from "@/lib/csv";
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

const SHOP_HEADER =
  "Name,Email,Financial Status,Currency,Subtotal,Discount Code,Discount Amount,Created at,Lineitem quantity,Lineitem name,Lineitem sku,Billing Name,Billing Country,Shipping Name,Shipping Country";
const SHOP_CSV = [
  SHOP_HEADER,
  "#1001,anna@example.com,paid,EUR,50,WELCOME10,5,2026-11-03 10:15:00 +0100,2,Product A,,Anna,AT,Anna,DE",
  "#1001,,,,,,,,1,Product B,,,,,",
  "#1002,bob@example.com,paid,EUR,30,,0,2026-10-20 09:00:00 +0100,1,Product B,,Bob,FR,Bob,FR",
].join("\n");

describe("detectColumns", () => {
  it("picks shipping country, line item name/quantity, order id and date from a multi-column shop export", () => {
    const header = SHOP_HEADER.split(",");
    const c = detectColumns(header);
    expect(header[c.country]).toBe("Shipping Country");
    expect(header[c.product]).toBe("Lineitem name");
    expect(header[c.quantity]).toBe("Lineitem quantity");
    expect(header[c.order]).toBe("Name");
    expect(header[c.date]).toBe("Created at");
  });
  it("does not treat 'Discount Code' or 'Billing Name' as quantity/product", () => {
    const c = detectColumns(["Discount Code", "Billing Name", "Destination", "Item"]);
    expect(c.quantity).toBe(-1);
    expect(c.product).toBe(3);
  });
  it("prefers delivery country over billing country regardless of order", () => {
    expect(detectColumns(["Delivery country", "Billing country", "Product"]).country).toBe(0);
    expect(detectColumns(["Billing country", "Ship to country", "Product"]).country).toBe(1);
  });
  it("keeps the simple header working", () => {
    expect(detectColumns(["country", "product", "quantity"])).toMatchObject({ country: 0, product: 1, quantity: 2 });
  });
});

describe("parseOrders with real shop exports", () => {
  it("imports a line-item export: fills the country of extra line items from the same order", () => {
    const r = parseOrders(SHOP_CSV, [A, B]);
    expect(r.fatal).toBeNull();
    expect(r.errors).toEqual([]);
    expect(r.lines).toEqual([
      { country: "DE", productId: "a", quantity: 2, date: "2026-11-03" },
      { country: "DE", productId: "b", quantity: 1, date: "2026-11-03" },
      { country: "FR", productId: "b", quantity: 1, date: "2026-10-20" },
    ]);
    expect(r.header[r.columns.country]).toBe("Shipping Country");
  });

  it("uses a manual column mapping when given", () => {
    const r = parseOrders(SHOP_CSV, [A, B], { country: 12 }); // Billing Country
    expect(r.lines.map((l) => l.country)).toEqual(["AT", "AT", "FR"]);
  });

  it("returns the header and detected columns even when a required column is missing", () => {
    const r = parseOrders("Ziel,Ding\nDE,Product A\n", [A]);
    expect(r.fatal).toMatch(/country/i);
    expect(r.header).toEqual(["Ziel", "Ding"]);
    const fixed = parseOrders("Ziel,Ding\nDE,Product A\n", [A], { country: 0, product: 1 });
    expect(fixed.lines).toEqual([{ country: "DE", productId: "a", quantity: 1 }]);
  });

  it("separates countries outside the EU and invalid codes from the counted rows", () => {
    const r = parseOrders("country,product\nUS,Product A\nXX,Product A\nEL,Product A\nUnited Kingdom,Product A\nDE,Product A\n", [A]);
    expect(r.lines.map((l) => l.country)).toEqual(["GR", "DE"]);
    expect(r.outsideEu).toBe(2);
    expect(r.errors.map((e) => e.line)).toEqual([2, 3, 5]);
    expect(r.errors[0].message).toMatch(/outside the EU/);
    expect(r.errors[1].message).toMatch(/Unknown country "XX"/);
  });
});

describe("normalizeCountry (EU only)", () => {
  it("maps EL to GR and rejects non-EU codes", () => {
    expect(normalizeCountry("EL")).toBe("GR");
    expect(normalizeCountry("US")).toBeNull();
    expect(normalizeCountry("XX")).toBeNull();
    expect(isKnownNonEu("US")).toBe(true);
    expect(isKnownNonEu("United Kingdom")).toBe(true);
    expect(isKnownNonEu("XX")).toBe(false);
  });
});

describe("parseOrderDate", () => {
  it("reads common export date formats", () => {
    expect(parseOrderDate("2026-11-03 10:15:00 +0100")).toBe("2026-11-03");
    expect(parseOrderDate("2026-11-03T10:15:00Z")).toBe("2026-11-03");
    expect(parseOrderDate("03.11.2026")).toBe("2026-11-03");
    expect(parseOrderDate("2026/11/03")).toBe("2026-11-03");
    expect(parseOrderDate("11/03/2026")).toBeNull(); // ambiguous day/month
    expect(parseOrderDate("2026-02-30")).toBeNull();
    expect(parseOrderDate("")).toBeNull();
  });
});

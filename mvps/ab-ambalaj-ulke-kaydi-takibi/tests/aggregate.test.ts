import { describe, expect, it } from "vitest";
import { aggregate, tableToCsv, formatGrams } from "@/lib/aggregate";
import type { Product } from "@/lib/types";

const A: Product = { id: "a", name: "Product A", sku: "", grams: { paper: 120, plastic: 10, glass: 0, metal: 0 } };
const B: Product = { id: "b", name: "Product B", sku: "", grams: { paper: 0, plastic: 0, glass: 300, metal: 0 } };

describe("aggregate", () => {
  it("computes the acceptance example", () => {
    const t = aggregate(
      [
        { country: "DE", productId: "a", quantity: 2 },
        { country: "FR", productId: "b", quantity: 1 },
        { country: "DE", productId: "b", quantity: 1 },
      ],
      [A, B],
    );
    expect(t.rows).toEqual([
      { country: "DE", grams: { paper: 240, plastic: 20, glass: 300, metal: 0 }, total: 560 },
      { country: "FR", grams: { paper: 0, plastic: 0, glass: 300, metal: 0 }, total: 300 },
    ]);
    expect(t.totals).toEqual({ paper: 240, plastic: 20, glass: 600, metal: 0 });
  });

  it("avoids float drift and skips lines for deleted products", () => {
    const C: Product = { id: "c", name: "C", sku: "", grams: { paper: 0.1, plastic: 0.2, glass: 0, metal: 0 } };
    const t = aggregate([{ country: "IT", productId: "c", quantity: 3 }, { country: "IT", productId: "gone", quantity: 9 }], [C]);
    expect(t.rows[0].grams.paper).toBe(0.3);
    expect(t.rows[0].grams.plastic).toBe(0.6);
    expect(t.skipped).toBe(1);
  });

  it("uses live product weights (editing a product updates the table)", () => {
    const lines = [{ country: "DE", productId: "a", quantity: 2 }];
    expect(aggregate(lines, [{ ...A, grams: { ...A.grams, paper: 100 } }]).rows[0].grams.paper).toBe(200);
  });
});

describe("tableToCsv", () => {
  it("writes the same values as the table", () => {
    const t = aggregate([{ country: "DE", productId: "a", quantity: 2 }], [A]);
    expect(tableToCsv(t)).toBe(
      "country,country_name,paper_g,plastic_g,glass_g,metal_g,total_g\nDE,Germany,240,20,0,0,260\nTOTAL,,240,20,0,0,260\n",
    );
  });
});

describe("formatGrams", () => {
  it("formats with thousands separators", () => {
    expect(formatGrams(1234567.5)).toBe("1,234,567.5");
    expect(formatGrams(0)).toBe("0");
  });
});

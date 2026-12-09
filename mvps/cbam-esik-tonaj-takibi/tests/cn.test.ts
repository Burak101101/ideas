import { describe, it, expect } from "vitest";
import { classify, normalizeCn } from "@/lib/cn";

describe("normalizeCn", () => {
  it("strips spaces and dots", () => {
    expect(normalizeCn("7318 15 90")).toBe("73181590");
    expect(normalizeCn("7601.10.00")).toBe("76011000");
  });
  it("rejects non-digit or wrong length codes", () => {
    expect(normalizeCn("73A8")).toBeNull();
    expect(normalizeCn("731")).toBeNull();
    expect(normalizeCn("12345678901")).toBeNull();
    expect(normalizeCn("")).toBeNull();
  });
});

describe("classify", () => {
  it("bolts and screws (7318) are iron and steel, counted", () => {
    expect(classify("73181590")).toMatchObject({ sector: "iron_steel", counted: true });
  });
  it("aluminium 7601 counted", () => {
    expect(classify("76011000")).toMatchObject({ sector: "aluminium", counted: true });
  });
  it("cement 2523 subheadings counted", () => {
    expect(classify("2523")).toMatchObject({ sector: "cement", counted: true });
    expect(classify("25232900")).toMatchObject({ sector: "cement", counted: true });
  });
  it("coffee 0901 is out of scope", () => {
    expect(classify("0901")).toMatchObject({ sector: null, counted: false });
  });
  it("chapter 72 exceptions: ferro-silicon, ferro-molybdenum, scrap", () => {
    expect(classify("72022100").counted).toBe(false);
    expect(classify("72027000").counted).toBe(false);
    expect(classify("72029910").counted).toBe(false);
    expect(classify("72041000").counted).toBe(false);
  });
  it("chapter 72 kept: ferro-manganese, flat-rolled", () => {
    expect(classify("72021100")).toMatchObject({ sector: "iron_steel", counted: true });
    expect(classify("72083900")).toMatchObject({ sector: "iron_steel", counted: true });
  });
  it("fertilisers incl. 3105 except 3105 60 00", () => {
    expect(classify("31021010")).toMatchObject({ sector: "fertilisers", counted: true });
    expect(classify("31052000")).toMatchObject({ sector: "fertilisers", counted: true });
    expect(classify("31056000").counted).toBe(false);
    expect(classify("28141000")).toMatchObject({ sector: "fertilisers", counted: true });
  });
  it("electricity and hydrogen are CBAM goods but not counted toward 50 t", () => {
    expect(classify("27160000")).toMatchObject({ sector: "electricity", counted: false });
    expect(classify("28041000")).toMatchObject({ sector: "hydrogen", counted: false });
  });
  it("other chapter 73 headings not listed are out of scope (7315 chains)", () => {
    expect(classify("73151100").counted).toBe(false);
  });
  it("a 4-digit code that is broader than a listed 8-digit line is ambiguous", () => {
    // 2808 alone is fully listed as 2808 00 00 → in scope
    expect(classify("2808").counted).toBe(true);
    // 3105 alone could be 3105 60 00 (excluded) → counted (conservative) but flagged
    expect(classify("3105")).toMatchObject({ counted: true, check: true });
    // 7202 alone could be an excluded ferro-alloy → counted, flagged
    expect(classify("7202")).toMatchObject({ counted: true, check: true });
  });
  it("2507 00 80 is only partly covered → counted, flagged", () => {
    expect(classify("25070080")).toMatchObject({ sector: "cement", counted: true, check: true });
  });
});

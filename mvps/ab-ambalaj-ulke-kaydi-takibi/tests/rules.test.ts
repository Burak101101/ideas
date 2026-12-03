import { describe, expect, it } from "vitest";
import { COUNTRIES, getCountry, countryName, RULES_VERIFIED_ON } from "@/lib/rules";

describe("country rules data", () => {
  it("covers at least DE, FR, ES and IT", () => {
    for (const c of ["DE", "FR", "ES", "IT"]) expect(getCountry(c)).toBeDefined();
    expect(RULES_VERIFIED_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("every rule has registry, representative, at least one schedule and https sources", () => {
    for (const c of COUNTRIES) {
      expect(c.registry.name.length).toBeGreaterThan(3);
      expect(c.registry.url).toMatch(/^https:\/\//);
      expect(["required-if-not-established", "optional", "unclear"]).toContain(c.representative.status);
      expect(c.representative.sourceUrl).toMatch(/^https:\/\//);
      expect(c.schedules.length).toBeGreaterThan(0);
      expect(c.sources.length).toBeGreaterThan(0);
      for (const s of c.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const s of c.schedules) {
        expect(["monthly", "quarterly", "annual"]).toContain(s.frequency);
        expect(s.sourceUrl).toMatch(/^https:\/\//);
        expect(s.dueDay).toBeGreaterThanOrEqual(1);
        expect(s.dueDay).toBeLessThanOrEqual(31);
        if (s.frequency === "annual") expect(s.dueMonth).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("has at least one monthly schedule", () => {
    expect(COUNTRIES.some((c) => c.schedules.some((s) => s.frequency === "monthly"))).toBe(true);
  });

  it("schedule ids are unique", () => {
    const ids = COUNTRIES.flatMap((c) => c.schedules.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("names EU countries without rule data", () => {
    expect(countryName("NL")).toBe("Netherlands");
    expect(countryName("DE")).toBe("Germany");
    expect(countryName("XX")).toBe("XX");
  });
});

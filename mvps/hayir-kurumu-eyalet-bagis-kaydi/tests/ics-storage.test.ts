import { describe, expect, it } from "vitest";
import { buildIcs, fold } from "@/lib/ics";
import { emptyState, exportJson, importJson, loadState, saveState, STORAGE_KEY } from "@/lib/storage";
import type { AppState } from "@/lib/types";

describe("buildIcs", () => {
  const ics = buildIcs(
    [{ uid: "CT-2026-11-11@x", date: "2026-11-11", summary: "Renewal due: Connecticut", description: "Docs: Form 990, audit; fee $50", url: "https://portal.ct.gov/x" }],
    new Date("2026-12-11T08:00:00.000Z"),
  );
  it("creates a valid calendar with one all-day event", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261111\r\nDTEND;VALUE=DATE:20261112");
    expect(ics).toContain("DTSTAMP:20261211T080000Z");
    expect(ics).toContain("DESCRIPTION:Docs: Form 990\\, audit\\; fee $50");
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });
  it("folds long lines to 75 octets", () => {
    const f = fold("DESCRIPTION:" + "é".repeat(100));
    for (const l of f.split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    expect(f.split("\r\n").slice(1).every((l) => l.startsWith(" "))).toBe(true);
  });
});

describe("storage", () => {
  const s: AppState = {
    donations: [{ date: "2026-01-02", cents: 500, state: "CT" }],
    sourceFile: "x.csv",
    registrations: { CT: { lastFiled: "2025-11-11", fyCovered: 2024 }, NY: { lastFiled: "", kind: "exemption" } },
    fiscalYearEndMonth: 6,
  };
  it("round-trips through storage", () => {
    const mem = new Map<string, string>();
    const st = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    expect(saveState(st, s)).toBe(true);
    expect(mem.has(STORAGE_KEY)).toBe(true);
    expect(loadState(st)).toEqual(s);
  });
  it("falls back to empty state on bad data", () => {
    expect(loadState({ getItem: () => "{bad" })).toEqual(emptyState());
    expect(loadState({ getItem: () => JSON.stringify({ ...s, donations: [{ date: "x" }] }) })).toEqual(emptyState());
    expect(loadState(undefined)).toEqual(emptyState());
  });
  it("reports failed saves", () => expect(saveState({ setItem: () => { throw new Error("quota"); } }, s)).toBe(false));
  it("exports and imports JSON", () => {
    const r = importJson(exportJson(s, new Date()));
    expect(r).toEqual({ ok: true, state: s });
  });
  it("accepts older exports without kind/fyCovered and rejects bad values", () => {
    const v1 = { format: "charity-registration-calendar", version: 1, data: { ...s, registrations: { CT: { lastFiled: "2025-11-11" } } } };
    expect(importJson(JSON.stringify(v1))).toMatchObject({ ok: true, state: { registrations: { CT: { lastFiled: "2025-11-11" } } } });
    const bad = (r: unknown) => JSON.stringify({ ...v1, data: { ...s, registrations: { CT: r } } });
    expect(importJson(bad({ lastFiled: "", kind: "other" }))).toMatchObject({ ok: false });
    expect(importJson(bad({ lastFiled: "", fyCovered: 1.5 }))).toMatchObject({ ok: false });
  });
  it("rejects foreign or damaged JSON", () => {
    expect(importJson("nope")).toMatchObject({ ok: false });
    expect(importJson('{"a":1}')).toMatchObject({ ok: false, error: expect.stringContaining("not an export") });
    expect(importJson(JSON.stringify({ format: "charity-registration-calendar", version: 1, data: { ...s, registrations: { ZZ: { lastFiled: "" } } } }))).toMatchObject({ ok: false });
  });
});

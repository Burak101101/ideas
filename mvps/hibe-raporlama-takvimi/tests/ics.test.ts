import { describe, expect, it } from "vitest";
import { buildIcs, escapeText, foldLine } from "../lib/ics";
import type { Grant } from "../lib/model";

const g = (over: Partial<Grant>): Grant => ({
  id: "g",
  funder: "F",
  name: "",
  amountCents: 0,
  startDate: "2026-01-01",
  endDate: "2026-12-31",
  reports: [],
  budget: [],
  expenses: [],
  ...over,
});

const NOW = new Date("2026-11-30T09:15:00Z");

describe("escapeText", () => {
  it("escapes backslash, semicolon, comma and newlines", () => {
    expect(escapeText("a\\b;c,d\ne")).toBe("a\\\\b\;c\\,d\\ne");
  });
});

describe("foldLine", () => {
  it("folds lines longer than 75 octets with CRLF + space", () => {
    const line = "SUMMARY:" + "x".repeat(100);
    const folded = foldLine(line);
    const parts = folded.split("\r\n");
    expect(parts.length).toBe(2);
    expect(Buffer.byteLength(parts[0])).toBeLessThanOrEqual(75);
    expect(parts[1].startsWith(" ")).toBe(true);
    expect(parts.map((p, i) => (i ? p.slice(1) : p)).join("")).toBe(line);
  });
  it("does not split multi-byte characters", () => {
    const line = "SUMMARY:" + "ğ".repeat(60);
    for (const p of foldLine(line).split("\r\n")) {
      expect(Buffer.byteLength(p)).toBeLessThanOrEqual(75);
      expect(p).not.toContain("�");
    }
  });
});

describe("buildIcs", () => {
  const grants = [
    g({
      id: "g1",
      funder: "River, Community Fund",
      name: "Youth program",
      reports: [
        { id: "r1", kind: "narrative", title: "", dueDate: "2026-12-07", status: "pending" },
        { id: "r2", kind: "financial", title: "Q4 budget", dueDate: "2027-01-15", status: "submitted" },
      ],
    }),
    g({ id: "g2", funder: "Oak Trust", reports: [{ id: "r3", kind: "financial", title: "", dueDate: "2026-12-31", status: "pending" }] }),
  ];
  const ics = buildIcs(grants, NOW);

  it("is a VCALENDAR with CRLF line endings", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
  });

  it("contains one VEVENT per report with all-day dates", () => {
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(3);
    expect(ics.match(/END:VEVENT/g)).toHaveLength(3);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261207\r\nDTEND;VALUE=DATE:20261208");
    expect(ics).toContain("DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101");
    expect(ics).toContain("DTSTAMP:20261130T091500Z");
    expect(ics).toMatch(/UID:r1@/);
  });

  it("puts the funder and report type in an escaped summary", () => {
    expect(ics).toContain("SUMMARY:Narrative report due – River\\, Community Fund");
    expect(ics).toContain("SUMMARY:[Submitted] Q4 budget (financial) – River\\, Community Fund");
  });

  it("produces an empty but valid calendar without reports", () => {
    const empty = buildIcs([], NOW);
    expect(empty).toContain("BEGIN:VCALENDAR");
    expect(empty).not.toContain("VEVENT");
  });
});

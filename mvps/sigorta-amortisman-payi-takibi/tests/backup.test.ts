import { describe, expect, it } from "vitest";
import { backupFileName, backupJson, backupStale, mergeBackup, readBackup } from "../lib/backup";
import { base, item, rec } from "./helpers";

describe("backup (review Ö2)", () => {
  const a = base({ id: "a", name: "A", items: [item("Roof", 1, 0)],
    receipts: [rec("r", 1, ["Roof"], { attachment: { name: "inv.pdf", type: "application/pdf", dataUrl: "data:application/pdf;base64,AA" } })] });
  const b = base({ id: "b", name: "B" });

  it("round-trips every claim including attachments", () => {
    const r = readBackup(backupJson([a, b], "2026-12-19"));
    expect(r).toEqual({ ok: true, value: [a, b] });
  });
  it("rejects files that are not a backup", () => {
    expect(readBackup("not json").ok).toBe(false);
    expect(readBackup(JSON.stringify({ hello: 1 })).ok).toBe(false);
    expect(readBackup(JSON.stringify({ app: "holdback-ledger", claims: [{ id: 1 }] }))).toEqual({ ok: false, error: "The backup file contains no valid claims." });
  });
  it("merge replaces claims with the same id and keeps the rest", () => {
    const a2 = { ...a, name: "A (restored)" };
    const r = mergeBackup([a, b], [a2, base({ id: "c", name: "C" })]);
    expect(r.claims.map((c) => c.name)).toEqual(["A (restored)", "B", "C"]);
    expect(r).toMatchObject({ added: 1, replaced: 1 });
  });
  it("file name and staleness reminder", () => {
    expect(backupFileName("2026-12-19")).toBe("holdback-ledger-backup-2026-12-19.json");
    expect(backupStale(null, 1, "2026-12-19")).toBe(true);
    expect(backupStale(null, 0, "2026-12-19")).toBe(false);
    expect(backupStale("2026-12-01", 2, "2026-12-19")).toBe(false);
    expect(backupStale("2026-11-01", 2, "2026-12-19")).toBe(true);
  });
});

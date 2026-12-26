import { expect, it } from "vitest";
import { deleteLease, merge, patchLine, sanitize } from "@/lib/state";
import { sampleState } from "@/lib/sample";

const s = sampleState("2026-12-26");
it("round-trips through JSON", () => expect(sanitize(JSON.parse(JSON.stringify(s)))).toEqual(s));
it("rejects foreign data and repairs broken records", () => {
  for (const x of [null, [], "x", {}, { leases: 1, statements: [] }]) expect(sanitize(x)).toBeNull();
  const r = sanitize({ leases: [{ id: "a", name: 5, extra: 1 }, { id: "../x" }, null], statements: [{ id: "s", leaseId: "a", lines: [{ name: {}, excluded: "maybe" }, 3] }, { id: "t", leaseId: "gone", lines: [] }] })!;
  expect(r.leases).toHaveLength(1);
  expect(r.leases[0].name).toBe("5");
  expect(r.statements).toHaveLength(1);
  expect(r.statements[0].lines).toHaveLength(1);
  expect(r.statements[0].lines[0]).toMatchObject({ name: "", excluded: "auto" });
});
it("merging a backup twice adds nothing; deleting a lease removes its statements", () => {
  expect(merge(s, s)).toEqual(s);
  expect(deleteLease(s, s.leases[0].id)).toEqual({ leases: [], statements: [] });
});
it("edits one line only", () => {
  const st = s.statements[0];
  const next = patchLine(s, st.id, st.lines[1].id, { amount: "1" }).statements[0];
  expect(next.lines.map((l) => l.amount)).toEqual(st.lines.map((l, i) => (i === 1 ? "1" : l.amount)));
});

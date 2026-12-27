"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { leaseShare } from "@/lib/calc";
import { deadline, parseDays } from "@/lib/dates";
import { formatPercent, parsePercent, splitExclusions } from "@/lib/parse";
import { deleteLease, newStatement, patchLease } from "@/lib/state";
import { update, useStore } from "@/lib/store";
import type { Lease } from "@/lib/types";
import { DeadlineTag, DeleteButton, Field, Missing, useToday } from "../../ui";

export default function LeasePage() {
  const { id } = useParams<{ id: string }>();
  const state = useStore();
  const today = useToday();
  const router = useRouter();
  if (!state || !today) return <p className="text-soft">Loading…</p>;
  const lease = state.leases.find((l) => l.id === id);
  if (!lease) return <Missing what="lease" />;

  const set = (key: keyof Lease) => (v: string) => update((s) => patchLease(s, id, { [key]: v }));
  const share = leaseShare(lease);
  const typedShare = Boolean(lease.fixedShare.trim() || (lease.tenantSqft.trim() && lease.buildingSqft.trim()));
  const exclusions = splitExclusions(lease.exclusions);
  const statements = state.statements.filter((s) => s.leaseId === id).sort((a, b) => b.year.localeCompare(a.year));

  const addStatement = () => {
    const last = Number(today.slice(0, 4)) - 1;
    const st = newStatement(id, { year: statements.some((s) => s.year.trim() === String(last)) ? "" : String(last) });
    update((s) => ({ ...s, statements: [...s.statements, st] }));
    router.push(`/statement/${st.id}`);
  };

  return (
    <>
      <p className="text-sm"><Link className="link" href="/">All leases</Link></p>
      <h1 className="mt-2 text-2xl font-bold break-words">{lease.name.trim() || "New lease"}</h1>
      <p className="mt-1 text-sm text-soft">Changes are saved as you type.</p>

      <section className="card mt-5">
        <h2 className="text-lg font-semibold">Terms from your lease</h2>
        {statements.length > 0 && <p className="mt-1 text-sm text-soft">Changes here also change the result of the statements below. If the lease was amended, first open each older statement and choose “Keep these terms for this statement”.</p>}
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="min-w-0 sm:col-span-2"><Field label="Name for this lease" value={lease.name} onChange={set("name")} placeholder="Main Street shop" /></div>
          <Field label="Your floor area (sq ft)" numeric value={lease.tenantSqft} onChange={set("tenantSqft")} />
          <Field label="Building's leasable area (sq ft)" numeric value={lease.buildingSqft} onChange={set("buildingSqft")} />
          <Field label="Share stated in the lease (%)" numeric value={lease.fixedShare} onChange={set("fixedShare")} hint="Optional. If filled, it is used instead of the floor areas." />
          <div className="min-w-0 self-center text-sm" data-testid="share">
            {share.pct !== null ? <>Your share of building costs: <strong>{formatPercent(share.pct)}</strong></> : <span className={typedShare ? "text-late" : "text-soft"}>{share.error}</span>}
          </div>
          <Field label="Yearly cap on controllable costs (%)" numeric value={lease.capPct} onChange={set("capPct")}
            error={lease.capPct.trim() && parsePercent(lease.capPct) === null ? "Enter a percentage between 0 and 100." : null}
            hint="Leave empty if your lease has no cap. Checked against last year's costs; cumulative caps are not supported." />
          <Field label="Days to dispute after receiving a statement" numeric value={lease.disputeDays} onChange={set("disputeDays")}
            error={lease.disputeDays.trim() && parseDays(lease.disputeDays) === null ? "Enter a whole number of days, such as 60." : null} hint="Look for “audit” or “objection” in your lease." />
          <div className="min-w-0 sm:col-span-2">
            <Field label="Costs your lease excludes" rows={4} value={lease.exclusions} onChange={set("exclusions")} placeholder={"roof replacement\nleasing commissions"} hint="One per line, or separated by commas. A statement line is flagged when it contains all the words of an entry." />
            {exclusions.length > 0 && <ul aria-label="Excluded costs" className="mt-2 flex flex-wrap gap-2 text-sm">{exclusions.map((e) => <li key={e} className="max-w-full rounded bg-paper px-2 py-0.5 break-words">{e}</li>)}</ul>}
          </div>
        </div>
      </section>

      <section className="card mt-5">
        <h2 className="text-lg font-semibold">Names and addresses for the letter</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Field label="Tenant name" value={lease.tenantName} onChange={set("tenantName")} />
          <Field label="Landlord name" value={lease.landlordName} onChange={set("landlordName")} />
          <Field label="Tenant address" rows={3} value={lease.tenantAddress} onChange={set("tenantAddress")} />
          <Field label="Landlord address for notices" rows={3} value={lease.landlordAddress} onChange={set("landlordAddress")} />
          <div className="min-w-0 sm:col-span-2"><Field label="Leased premises" value={lease.premises} onChange={set("premises")} /></div>
        </div>
      </section>

      <section className="card mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Yearly statements</h2>
          <button className="btn btn-main" onClick={addStatement}>Add a statement</button>
        </div>
        {statements.length ? (
          <ul className="mt-3 divide-y divide-line">
            {statements.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <Link className="link" href={`/statement/${s.id}`}>{s.year.trim() || "Year not set"}</Link>
                <DeadlineTag d={deadline(lease, s, today)} />
              </li>
            ))}
          </ul>
        ) : <p className="mt-2 text-sm text-soft">None yet.</p>}
      </section>

      <div className="mt-6">
        <DeleteButton label="Delete this lease" warning={`Delete this lease and its ${statements.length} statement(s)?`} onDelete={() => { router.push("/"); update((s) => deleteLease(s, id)); }} />
      </div>
    </>
  );
}

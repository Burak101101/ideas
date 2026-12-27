"use client";
import Link from "next/link";
import { leaseShare } from "@/lib/calc";
import { formatPercent, splitExclusions } from "@/lib/parse";
import { leaseFor, patchStatement, termsOf } from "@/lib/state";
import { update } from "@/lib/store";
import { type Lease, type Statement, TERM_KEYS } from "@/lib/types";

/** Shows which lease terms a statement is checked against and lets the user keep them when the lease changes later. */
export function TermsUsed({ current, st }: { current: Lease; st: Statement }) {
  const lease = leaseFor(current, st);
  const share = leaseShare(lease);
  const kept = st.terms;
  const differs = kept !== null && TERM_KEYS.some((k) => kept[k] !== current[k]);
  const excluded = splitExclusions(lease.exclusions).length;
  const summary = [
    share.pct === null ? "share not set" : `share ${formatPercent(share.pct)}`,
    lease.capPct.trim() ? `cap ${lease.capPct.trim().replace(/\s*%$/, "")}%` : "no cap",
    `${excluded} excluded cost${excluded === 1 ? "" : "s"}`,
    lease.disputeDays.trim() ? `${lease.disputeDays.trim()} days to dispute` : "dispute period not set",
  ].join(", ");
  const patch = (terms: Statement["terms"]) => update((s) => patchStatement(s, st.id, { terms }));
  return (
    <section className="card mt-5 text-sm" data-testid="terms">
      <h2 className="text-lg font-semibold">Lease terms used</h2>
      <p className="mt-1 break-words">{summary[0].toUpperCase() + summary.slice(1)}.</p>
      <p className="mt-1 text-soft">
        {!kept ? "These follow the lease. Keep them here if your lease changes for later years." : differs ? "Kept for this statement. The lease now has different terms." : "Kept for this statement. Later changes to the lease will not affect it."}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {kept ? <button className="btn" onClick={() => patch(null)}>Use the lease&apos;s current terms</button> : <button className="btn" onClick={() => patch(termsOf(current))}>Keep these terms for this statement</button>}
        <Link className="link" href={`/lease/${current.id}`}>Open the lease</Link>
      </div>
    </section>
  );
}

"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { alertFor, deadline, totals, windowLabel } from "@/lib/claim";
import { fmtDate } from "@/lib/dates";
import { fmtMoney } from "@/lib/money";
import { newId } from "@/lib/storage";
import { AlertBadge, alertText } from "./badges";
import { BackupSection } from "./backup-section";
import { ClaimForm } from "./claim-form";
import { useClaims } from "./use-claims";

export default function Home() {
  const { claims, loaded, today, update } = useClaims();
  const router = useRouter();

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      <section>
        <h1 className="text-2xl font-bold">Recover the depreciation your insurer held back</h1>
        <p className="mt-1 max-w-3xl text-sm text-ink/70">
          After a covered loss most replacement-cost policies first pay the actual cash value (ACV) and hold back depreciation
          until you repair or replace — and only if you ask in time. Track each claim&rsquo;s payments, receipts and deadline here.
        </p>
      </section>

      <section className="card" aria-labelledby="claims-h">
        <h2 id="claims-h" className="mb-3 text-lg font-semibold">Your claims</h2>
        {!loaded ? <p className="text-sm text-ink/60">Loading…</p> : claims.length === 0 ? (
          <p className="text-sm text-ink/60">No claims yet. Create one below.</p>
        ) : (
          <ul className="divide-y divide-line">
            {claims.map((c) => {
              const d = deadline(c);
              const a = alertFor(c, today);
              const t = totals(c);
              return (
                <li key={c.id} data-testid="claim-row" data-claim={c.name} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Link href={`/claims/${c.id}`} className="font-semibold text-teal underline-offset-2 hover:underline">{c.name}</Link>
                    <div className="text-xs text-ink/60">{c.policyType} · loss {fmtDate(c.lossDate)} · {windowLabel(c)}</div>
                    {a.level !== "none" && <div data-testid="claim-alert" className={`mt-1 text-sm ${a.level === "passed" ? "text-brick" : "text-amber"}`}>{alertText(a)}</div>}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm sm:justify-end">
                    <span data-col="deadline">{d ? <>Deadline <strong>{fmtDate(d)}</strong></> : "Deadline starts with first ACV payment"}</span>
                    <AlertBadge alert={a} />
                    <span data-col="holdback">Holdback {fmtMoney(t.pendingDepCents)}</span>
                    <span data-col="claimable">Claimable <strong>{fmtMoney(t.recoverableCents)}</strong></span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card" aria-labelledby="new-h">
        <h2 id="new-h" className="mb-3 text-lg font-semibold">New claim</h2>
        {loaded && (
          <ClaimForm today={today} submitLabel="Create claim" onSubmit={(f) => {
            const id = newId();
            if (!update((prev) => [...prev, { id, ...f, items: [], payments: [], receipts: [] }])) return "Could not save — browser storage is full or blocked.";
            router.push(`/claims/${id}`);
            return null;
          }} />
        )}
      </section>

      {loaded && <BackupSection claims={claims} today={today} update={update} />}

      <p className="text-xs text-ink/60">
        Holdback Ledger is a record-keeping tool, not legal or insurance advice. Your policy wording and your state&rsquo;s rules decide what you can recover.
      </p>
    </main>
  );
}

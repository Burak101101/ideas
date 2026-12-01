"use client";

import { useMemo, useState } from "react";
import { formatDate } from "@/lib/dates";
import {
  applySplit,
  candidateJobs,
  comboSuggestions,
  descriptionMentions,
  jobLabel,
  jobOwedCents,
  openJobsFor,
  paymentUnassignedCents,
  removeAllocation,
  type Job,
  type Payment,
} from "@/lib/ledger";
import { formatMoney, parseAmount } from "@/lib/money";
import type { TabProps } from "./matcher";
import { btnGhost, btnPrimary, card, inputBase } from "./ui";

const SPLIT_LIMIT = 40;

export default function MatchPanel({ ledger, setLedger, payment, onClose }: TabProps & { payment: Payment; onClose: () => void }) {
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState("");
  const [error, setError] = useState<string | null>(null);

  const left = paymentUnassignedCents(ledger, payment.id);
  const singles = useMemo(() => candidateJobs(ledger, payment.id), [ledger, payment.id]);
  const combos = useMemo(() => (singles.length ? [] : comboSuggestions(ledger, payment.id)), [ledger, payment.id, singles.length]);
  const current = ledger.allocations
    .filter((a) => a.paymentId === payment.id)
    .map((a) => ({ a, job: ledger.jobs.find((j) => j.id === a.jobId)! }))
    .filter((x) => x.job);

  const open = useMemo(() => {
    const all = openJobsFor(ledger, payment.id);
    const named = all.filter((j) => descriptionMentions(payment.description, j.company));
    const ordered = [...named, ...all.filter((j) => !named.includes(j))];
    const f = filter.trim().toLowerCase();
    return f ? ordered.filter((j) => `${j.company} ${j.orderNo}`.toLowerCase().includes(f)) : ordered;
  }, [ledger, payment, filter]);

  let typedTotal = 0;
  let typedBad = false;
  for (const v of Object.values(amounts)) {
    const a = parseAmount(v);
    if (a.error) typedBad = true;
    else typedTotal += a.cents;
  }

  function assign(split: Record<string, number>) {
    const r = applySplit(ledger, payment.id, split);
    setError(r.error);
    if (!r.error) {
      setLedger(r.ledger);
      setAmounts({});
    }
  }

  function assignTyped() {
    const split: Record<string, number> = {};
    for (const [id, v] of Object.entries(amounts)) {
      const a = parseAmount(v);
      if (a.error) {
        const job = ledger.jobs.find((j) => j.id === id);
        setError(`${job ? jobLabel(job) : "Amount"}: ${a.error}`);
        return;
      }
      if (!a.empty) split[id] = a.cents;
    }
    assign(split);
  }

  const jobLine = (j: Job) => (
    <span className="min-w-0 break-words">
      <span className="font-medium">{jobLabel(j)}</span>
      <span className="text-ink/60">
        {" "}
        · {formatDate(j.date)} · owes {formatMoney(jobOwedCents(ledger, j))}
      </span>
    </span>
  );

  return (
    <section aria-label="Match payment" className={`${card} border-teal/40`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">Match this deposit</h2>
          <p className="break-words text-sm text-ink/70">
            {formatDate(payment.date)} · {payment.description || "(no description)"} · {formatMoney(payment.amountCents)}
          </p>
          <p className={`mt-1 text-sm font-semibold ${left ? "text-amber" : "text-moss"}`}>
            {left ? `${formatMoney(left)} left to assign` : "Fully assigned"}
          </p>
        </div>
        <button className={btnGhost} onClick={onClose}>
          Close
        </button>
      </div>

      {current.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold">Assigned so far</h3>
          <ul aria-label="Assigned jobs" className="mt-1 divide-y divide-ink/10">
            {current.map(({ a, job }) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="min-w-0 break-words">
                  {formatMoney(a.amountCents)} → {jobLabel(job)} <span className="text-ink/60">· {formatDate(job.date)}</span>
                </span>
                <button className={btnGhost} onClick={() => setLedger(removeAllocation(ledger, a.id))} aria-label={`Unassign ${jobLabel(job)}`}>
                  Unassign
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {left > 0 && (
        <>
          <div className="mt-4">
            <h3 className="text-sm font-semibold">Jobs owing exactly {formatMoney(left)}</h3>
            <p className="text-xs text-ink/60">Signed on or before the deposit date. Companies named in the bank description come first.</p>
            {singles.length === 0 ? (
              <p className="mt-1 text-sm text-ink/60">No open job owes exactly this amount.</p>
            ) : (
              <ul aria-label="Suggested jobs" className="mt-1 divide-y divide-ink/10">
                {singles.slice(0, 10).map((j) => (
                  <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                    {jobLine(j)}
                    <button className={btnPrimary} onClick={() => assign({ [j.id]: left })}>
                      Assign
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {combos.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-semibold">Possible batch payouts</h3>
              <p className="text-xs text-ink/60">Two or three open jobs that add up to {formatMoney(left)}.</p>
              <ul aria-label="Batch suggestions" className="mt-1 divide-y divide-ink/10">
                {combos.map((js) => (
                  <li key={js.map((j) => j.id).join()} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                    <span className="flex min-w-0 flex-col">
                      {js.map((j) => (
                        <span key={j.id}>{jobLine(j)}</span>
                      ))}
                    </span>
                    <button className={btnPrimary} onClick={() => assign(Object.fromEntries(js.map((j) => [j.id, jobOwedCents(ledger, j)])))}>
                      Assign all
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4">
            <h3 className="text-sm font-semibold">Split across jobs</h3>
            <p className="text-xs text-ink/60">Type how much of this deposit goes to each job. Leave the rest empty.</p>
            <label className="mt-2 block text-sm">
              <span className="sr-only">Filter jobs</span>
              <input className={`${inputBase} w-full sm:w-64`} placeholder="Filter by company or order #" value={filter} onChange={(e) => setFilter(e.target.value)} />
            </label>
            {open.length === 0 ? (
              <p className="mt-2 text-sm text-ink/60">No unpaid jobs dated on or before {formatDate(payment.date)}.</p>
            ) : (
              <ul aria-label="Open jobs" className="mt-2 divide-y divide-ink/10">
                {open.slice(0, SPLIT_LIMIT).map((j) => (
                  <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                    {jobLine(j)}
                    <input
                      className={`${inputBase} mt-0 w-28`}
                      inputMode="decimal"
                      placeholder="0.00"
                      aria-label={`Amount for ${jobLabel(j)} (${formatDate(j.date)})`}
                      value={amounts[j.id] ?? ""}
                      onChange={(e) => setAmounts({ ...amounts, [j.id]: e.target.value })}
                    />
                  </li>
                ))}
              </ul>
            )}
            {open.length > SPLIT_LIMIT && (
              <p className="mt-1 text-xs text-ink/60">Showing {SPLIT_LIMIT} of {open.length}. Use the filter to find others.</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button className={btnPrimary} onClick={assignTyped} disabled={open.length === 0}>
                Assign split
              </button>
              <span className={`text-sm tabular-nums ${typedTotal > left || typedBad ? "text-brick" : "text-ink/70"}`}>
                Assigning {formatMoney(typedTotal)} of {formatMoney(left)}
              </span>
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-sm text-brick">
              {error}
            </p>
          )}
        </>
      )}
    </section>
  );
}

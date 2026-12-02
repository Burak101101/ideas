"use client";

import { useState } from "react";
import { formatDate, formatDays } from "@/lib/dates";
import { companyStats, MAX_OVERDUE_DAYS, overdueByCompany } from "@/lib/ledger";
import { formatMoney } from "@/lib/money";
import type { TabProps } from "./matcher";
import { card, inputBase, label, plural } from "./ui";

export default function OverdueTab({ ledger, setLedger, today }: TabProps) {
  const [days, setDays] = useState(String(ledger.settings.overdueDays));
  const [err, setErr] = useState<string | null>(null);
  const groups = today ? overdueByCompany(ledger, today, ledger.settings.overdueDays) : [];
  const stats = companyStats(ledger);

  function changeDays(v: string) {
    setDays(v);
    const n = Number(v);
    if (v.trim() === "" || !Number.isInteger(n) || n < 0 || n > MAX_OVERDUE_DAYS) {
      setErr(`Enter a whole number of days from 0 to ${MAX_OVERDUE_DAYS}.`);
      return;
    }
    setErr(null);
    setLedger({ ...ledger, settings: { ...ledger.settings, overdueDays: n } });
  }

  return (
    <div className="space-y-6">
      <section aria-labelledby="od-h" className={card}>
        <h2 id="od-h" className="text-lg font-semibold">
          Unpaid past due
        </h2>
        <div className="mt-2 flex flex-wrap items-end gap-3">
          <div>
            <label className={label} htmlFor="od-days">
              Overdue after (days)
            </label>
            <input
              id="od-days"
              type="number"
              min={0}
              max={MAX_OVERDUE_DAYS}
              className={`${inputBase} w-28`}
              value={days}
              aria-invalid={!!err}
              onChange={(e) => changeDays(e.target.value)}
            />
          </div>
          <p className="pb-2 text-sm text-ink/60">Jobs not fully paid this many days after the signing date.</p>
        </div>
        {err && (
          <p role="alert" className="mt-1 text-sm text-brick">
            {err}
          </p>
        )}
        {groups.length === 0 ? (
          <p className="mt-4 text-sm text-ink/60">Nothing overdue. Nice.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {groups.map((g) => (
              <section key={g.company} aria-label={`Overdue: ${g.company}`} className="rounded-lg border border-brick/20 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="min-w-0 break-words font-semibold">{g.company}</h3>
                  <p className="text-sm font-semibold text-brick">
                    {formatMoney(g.owedCents)} owed · {plural(g.jobs.length, "job")}
                  </p>
                </div>
                <ul className="mt-2 divide-y divide-ink/10 text-sm">
                  {g.jobs.map(({ job, owedCents, daysOld }) => (
                    <li key={job.id} className="flex flex-wrap justify-between gap-2 py-1.5">
                      <span className="min-w-0 break-words">
                        {formatDate(job.date)}
                        {job.orderNo && <> · #{job.orderNo}</>}
                      </span>
                      <span className="tabular-nums">
                        {formatMoney(owedCents)} · <span className="text-brick">{formatDays(daysOld)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="cs-h" className={card}>
        <h2 id="cs-h" className="text-lg font-semibold">
          How fast each company pays
        </h2>
        <p className="text-sm text-ink/60">Days from signing to the deposit that finished paying the job. Only fully paid jobs count.</p>
        {stats.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No jobs yet.</p>
        ) : (
          <div className="mt-3 max-w-full overflow-x-auto">
            <table aria-label="Company payment times" className="w-full table-fixed text-left text-sm">
              <thead className="text-xs text-ink/60">
                <tr>
                  <th className="w-2/5 py-1 pr-2 font-medium">Company</th>
                  <th className="py-1 pr-2 font-medium">Paid / jobs</th>
                  <th className="py-1 pr-2 font-medium">Still owed</th>
                  <th className="py-1 font-medium">Avg. days to pay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {stats.map((s) => (
                  <tr key={s.company}>
                    <td className="break-words py-1.5 pr-2 font-medium">{s.company}</td>
                    <td className="py-1.5 pr-2 tabular-nums">
                      {s.paidJobs} / {s.jobs}
                    </td>
                    <td className="py-1.5 pr-2 tabular-nums">{formatMoney(s.owedCents)}</td>
                    <td className="py-1.5 tabular-nums">{s.avgDaysToPay === null ? "—" : formatDays(s.avgDaysToPay)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

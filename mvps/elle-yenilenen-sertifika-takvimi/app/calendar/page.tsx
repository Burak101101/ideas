import Link from "next/link";
import { certsWithDevices } from "@/lib/queries";
import { monthLabel, today as todayFn } from "@/lib/dates";
import { projectRenewals, STEPS, workload } from "@/lib/rules";
import { badge, card, td, th } from "../ui";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const today = todayFn();
  const certs = await certsWithDevices();
  const rows = certs
    .flatMap((c) => projectRenewals(c, today).map((r) => ({ ...r, cert: c })))
    .sort((a, b) => a.renewOn.localeCompare(b.renewOn) || a.cert.commonName.localeCompare(b.cert.commonName));
  const w = workload(certs, today);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Renewal calendar — next 24 months</h1>
        <p className="text-sm text-stone-600">
          Maximum public TLS lifetimes: {STEPS.slice(1).map((s) => `${s.lifetime} days from ${s.from}`).join(", ")}. Domain validation can be reused for {STEPS.slice(1).map((s) => `${s.dcv} days from ${s.from}`).join(", ")} (
          <a className="underline" href="https://www.ssl.com/article/the-200-day-certificate-deadline-is-coming-are-you-ready/" target="_blank" rel="noreferrer">
            source
          </a>
          ).
        </p>
      </div>

      <section className={card} aria-label="Monthly workload">
        <h2 className="font-semibold">Manual replacements per client per month</h2>
        {w.clients.length === 0 ? (
          <p className="mt-2 text-sm text-stone-600">No devices recorded yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[420px]" aria-label="Workload by client">
              <thead className="border-b border-stone-200">
                <tr>
                  <th className={th}>Month</th>
                  {w.clients.map((c) => (
                    <th key={c} className={th}>
                      {c}
                    </th>
                  ))}
                  <th className={th}>Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {w.months.map((m) => {
                  const total = w.clients.reduce((s, c) => s + (w.counts[m][c] ?? 0), 0);
                  return (
                    <tr key={m} data-month={m} className={total ? "" : "text-stone-400"}>
                      <td className={td}>{monthLabel(m)}</td>
                      {w.clients.map((c) => (
                        <td key={c} className={td} data-client={c}>
                          {w.counts[m][c] ?? 0}
                        </td>
                      ))}
                      <td className={`${td} font-medium`}>{total}</td>
                    </tr>
                  );
                })}
                <tr className="border-t-2 border-stone-200 font-semibold">
                  <td className={td}>24 months</td>
                  {w.clients.map((c) => (
                    <td key={c} className={td}>
                      {w.totals[c] ?? 0}
                    </td>
                  ))}
                  <td className={td}>{Object.values(w.totals).reduce((a, b) => a + b, 0)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={card} aria-label="All renewals">
        <h2 className="font-semibold">All projected renewals</h2>
        {rows.length === 0 ? (
          <p className="mt-2 text-sm text-stone-600">No certificates yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-stone-200">
                <tr>
                  <th className={th}>Renew on</th>
                  <th className={th}>Certificate</th>
                  <th className={th}>Rule</th>
                  <th className={th}>New expiry</th>
                  <th className={th}>DCV</th>
                  <th className={th}>Devices</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((r) => (
                  <tr key={`${r.cert.id}-${r.renewOn}`}>
                    <td className={td}>
                      {r.renewOn} {r.overdue && <span className={`${badge} bg-red-100 text-red-800`}>Overdue</span>}
                    </td>
                    <td className={`${td} break-all`}>
                      <Link className="text-emerald-800 hover:underline" href={`/certificates/${r.cert.id}`}>
                        {r.cert.commonName}
                      </Link>
                    </td>
                    <td className={td}>{r.rule}</td>
                    <td className={td}>{r.newExpiresOn}</td>
                    <td className={td}>{r.dcvNeeded ? <span className={`${badge} bg-amber-100 text-amber-900`}>Re-validation needed</span> : "reuse"}</td>
                    <td className={td}>{r.cert.devices.length}</td>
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

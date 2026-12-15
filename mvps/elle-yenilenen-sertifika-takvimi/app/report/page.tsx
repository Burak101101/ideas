import { today as todayFn } from "@/lib/dates";
import { readFilter, reportClients, reportRows } from "@/lib/report-query";
import { btn, btnGhost, card, input, label, td, th } from "../ui";

export const dynamic = "force-dynamic";

export default async function ReportPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const today = todayFn();
  const f = readFilter(await searchParams, today);
  const [rows, clients] = await Promise.all([reportRows(f), reportClients()]);
  const qs = new URLSearchParams({ client: f.client, from: f.from, to: f.to }).toString();
  const invalid = f.from > f.to;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Billable work report</h1>
        <p className="text-sm text-stone-600">Certificate replacements marked “installed”, per client and date range.</p>
      </div>
      <form className={`${card} flex flex-wrap items-end gap-3`} aria-label="Report filter">
        <label className={label}>
          Client
          <select name="client" defaultValue={f.client} className={input}>
            <option value="">All clients</option>
            {f.client && !clients.includes(f.client) && <option value={f.client}>{f.client}</option>}
            {clients.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          From
          <input type="date" name="from" defaultValue={f.from} className={input} />
        </label>
        <label className={label}>
          To
          <input type="date" name="to" defaultValue={f.to} className={input} />
        </label>
        <button type="submit" className={btn}>
          Show report
        </button>
      </form>

      {f.ignored.length > 0 && (
        <p role="alert" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Ignored an invalid {f.ignored.map((k) => `“${k === "from" ? "From" : "To"}”`).join(" and ")} date; showing {f.from} to {f.to} instead.
        </p>
      )}
      <section className={card} aria-label="Report">
        {invalid ? (
          <p role="alert" className="text-sm text-red-700">“From” is after “To”.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium break-all" data-testid="report-count">
                {rows.length} replacement{rows.length === 1 ? "" : "s"} · {f.client || "all clients"} · {f.from} to {f.to}
              </p>
              <a href={`/report/csv?${qs}`} className={btnGhost} download>
                Download CSV
              </a>
            </div>
            {rows.length > 0 && (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[640px]">
                  <thead className="border-b border-stone-200">
                    <tr>
                      <th className={th}>Installed</th>
                      <th className={th}>Client</th>
                      <th className={th}>Device</th>
                      <th className={th}>Endpoint</th>
                      <th className={th}>Certificate</th>
                      <th className={th}>Owner</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {rows.map((r) => (
                      <tr key={r.id}>
                        <td className={td}>{r.installedOn}</td>
                        <td className={td}>{r.client}</td>
                        <td className={td}>{r.deviceName}</td>
                        <td className={`${td} break-all`}>{r.endpoint}</td>
                        <td className={`${td} break-all`}>{r.commonName}</td>
                        <td className={td}>{r.owner}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

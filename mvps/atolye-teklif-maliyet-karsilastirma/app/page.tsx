import Link from "next/link";
import { db, getSettings, quoteNumber } from "@/lib/db";
import { totalsOf } from "@/lib/view";
import { winRate, STATUSES } from "@/lib/report";
import { date, money, pct } from "@/lib/format";
import { card, statusStyle, td, th } from "@/app/ui";

export const dynamic = "force-dynamic";

export default async function QuotesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = STATUSES.includes(status as never) ? status : undefined;
  const [all, s, machineCount] = await Promise.all([
    db.quote.findMany({ orderBy: { id: "desc" }, include: { operations: true, materials: true } }),
    getSettings(),
    db.machine.count(),
  ]);
  const w = winRate(all.map((q) => q.status));
  const quotes = filter ? all.filter((q) => q.status === filter) : all;
  const completed = all.filter((q) => q.completedAt).length;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Quotes</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className={card}>
          <p className="text-xs uppercase tracking-wide text-stone-500">Win rate</p>
          <p className="text-2xl font-semibold" data-testid="win-rate">{pct(w.ratePct, false)}</p>
          <p className="text-xs text-stone-500">
            {w.won} won · {w.lost} lost (decided quotes only)
          </p>
        </div>
        <div className={card}>
          <p className="text-xs uppercase tracking-wide text-stone-500">Open</p>
          <p className="text-2xl font-semibold">{w.open}</p>
          <p className="text-xs text-stone-500">draft or sent</p>
        </div>
        <div className={card}>
          <p className="text-xs uppercase tracking-wide text-stone-500">Completed jobs</p>
          <p className="text-2xl font-semibold">{completed}</p>
          <Link href="/report" className="text-xs text-amber-700 underline">
            See quote vs actual report
          </Link>
        </div>
      </div>

      {all.length === 0 ? (
        <div className={`${card} text-sm text-stone-600`}>
          <p>No quotes yet.</p>
          <ol className="mt-2 list-decimal pl-5">
            <li className={machineCount ? "line-through" : ""}>
              Add your machines and materials on <Link href="/rates" className="text-amber-700 underline">Rates</Link>.
            </li>
            <li>
              Create a <Link href="/quotes/new" className="text-amber-700 underline">new quote</Link>, send it, mark it won or lost.
            </li>
            <li>When a won job is finished, enter the real hours — the report shows where your quotes are off.</li>
          </ol>
        </div>
      ) : (
        <>
          <nav className="flex flex-wrap gap-2 text-sm" aria-label="Filter">
            {[undefined, ...STATUSES].map((st) => (
              <Link
                key={st ?? "all"}
                href={st ? `/?status=${st}` : "/"}
                className={`rounded-full border px-3 py-0.5 ${filter === st ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 bg-white"}`}
              >
                {st ?? "all"}
              </Link>
            ))}
          </nav>
          <div className={`${card} overflow-x-auto p-0 sm:p-0`}>
            <table className="w-full min-w-[640px]" aria-label="Quotes">
              <thead>
                <tr className="border-b border-stone-200">
                  <th className={th}>No.</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Part</th>
                  <th className={`${th} text-right`}>Qty</th>
                  <th className={`${th} text-right`}>Price</th>
                  <th className={th}>Status</th>
                  <th className={th}>Created</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((q) => (
                  <tr key={q.id} className="border-b border-stone-100 hover:bg-stone-50">
                    <td className={td}>
                      <Link href={`/quotes/${q.id}`} className="font-medium text-amber-800 underline">
                        {quoteNumber(q.id)}
                      </Link>
                    </td>
                    <td className={td}>{q.customer}</td>
                    <td className={td}>{q.partName}</td>
                    <td className={`${td} text-right`}>{q.quantity}</td>
                    <td className={`${td} text-right`}>{money(totalsOf(q).priceCents, s.currencySymbol)}</td>
                    <td className={td}>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${statusStyle[q.status]}`}>{q.status}</span>
                      {q.completedAt && <span className="ml-1 text-xs text-stone-500">· completed</span>}
                    </td>
                    <td className={td}>{date(q.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

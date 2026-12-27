import Link from "next/link";
import type { Result } from "@/lib/calc";
import { formatMoney, formatPercent } from "@/lib/parse";

const Row = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <div className={`flex justify-between gap-4 py-1.5 ${strong ? "text-lg font-bold" : ""}`}><dt>{label}</dt><dd className="tabular-nums">{value}</dd></div>
);

const balance = (c: number) => (c < 0 ? `${formatMoney(-c)} due back to you` : `${formatMoney(c)} to pay`);

export function Outcome({ r, leaseId, year }: { r: Result; leaseId: string; year: string }) {
  return (
    <section className="card mt-5" data-testid="outcome" aria-live="polite">
      <h2 className="text-lg font-semibold">Result</h2>
      {r.issues.length > 0 && (
        <div className="mt-2 text-sm text-late">
          <p className="font-medium">Fix these to see the result:</p>
          <ul className="list-disc pl-5 break-words">{r.issues.map((x) => <li key={x}>{x}</li>)}</ul>
          {r.share.error && <Link className="link" href={`/lease/${leaseId}`}>Open the lease</Link>}
        </div>
      )}
      {!r.issues.length && !r.lines.length && <p className="mt-2 text-sm text-soft">Add the costs listed on the statement.</p>}
      {r.warnings.map((w) => <p key={w} className="mt-2 text-sm text-soon">{w}</p>)}
      {r.correct !== null && (
        <>
          <dl className="mt-2 max-w-lg">
            <Row label="Building costs listed" value={formatMoney(r.total)} />
            <Row label={`Your share under the lease (${formatPercent(r.share.pct!)}${r.period.text ? ` for ${r.period.text}` : ""})`} value={formatMoney(r.correct)} />
            {r.claimed !== null && <Row label="Billed by the landlord" value={formatMoney(r.claimed)} />}
            {r.diff !== null && <Row strong label="Possible overcharge" value={formatMoney(r.over)} />}
          </dl>
          {r.claimed === null && <p className="mt-2 text-sm">Enter your share as billed to compare it.</p>}
          {r.askPeriod && (
            <p role="alert" className="mt-2 rounded border border-soon bg-[#fff4dd] p-3 text-sm text-soon">
              The bill is lower than its own figures give for a full year. If you were a tenant for only part of {year}, enter that time above: a part-year bill can still contain an overcharge.
            </p>
          )}
          {r.diff !== null && r.over === 0 && !r.askPeriod && (
            <p className="mt-2 text-sm">
              {r.diff <= -100
                ? "The landlord billed less than your lease allows, so there is nothing to dispute here."
                : r.diff >= 100
                  ? "The difference comes from rounding or from how the part of the year was counted, so it is not treated as an overcharge."
                  : "The bill matches your lease on the points checked here."}
            </p>
          )}
          {r.notBilled.length > 0 && <p className="mt-2 text-sm break-words">Listed on the statement but already left out of your bill: {r.notBilled.join("; ")}.</p>}
          {r.items.length > 0 && (
            <>
              <h3 className="mt-4 font-semibold">{r.diff === null ? "Findings so far" : "What makes up the difference"}</h3>
              <ul className="mt-1 divide-y divide-line">
                {r.items.map((i, n) => (
                  <li key={n} data-testid="finding" className="flex justify-between gap-4 py-2">
                    <div className="min-w-0"><p className="font-medium break-words">{i.title}</p><p className="text-sm text-soft break-words">{i.detail}</p></div>
                    <span className={`shrink-0 font-semibold tabular-nums ${i.amount > 0 && i.kind !== "rounding" ? "text-late" : ""}`}>{formatMoney(i.amount)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {r.balance && (
            <p className="mt-3 text-sm">After {formatMoney(r.balance.paid)} in estimates, the statement leaves {balance(r.balance.claimed)}. Under your lease it should be <strong>{balance(r.balance.correct)}</strong>.</p>
          )}
        </>
      )}
    </section>
  );
}

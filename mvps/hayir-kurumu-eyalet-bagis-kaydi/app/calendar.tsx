"use client";
import { icsEvents, lateFeeText, renewals, type Renewal } from "@/lib/calendar";
import { daysBetween, formatDate } from "@/lib/dates";
import { buildIcs } from "@/lib/ics";
import { formatUsd } from "@/lib/money";
import { RULES_BY_CODE } from "@/lib/rules";
import { stateName } from "@/lib/states";
import type { AppState } from "@/lib/types";
import { downloadText } from "./download";
import { btn, card, h2 } from "./ui";

const GROUPS = [
  { key: "overdue", title: "Overdue", tone: "border-clay bg-clay-soft" },
  { key: "soon", title: "Due within 90 days", tone: "border-ochre bg-ochre-soft" },
  { key: "later", title: "Later", tone: "border-line bg-white" },
  { key: "missing", title: "Missing last filing date", tone: "border-line bg-paper" },
] as const;

function Item({ r, today }: { r: Renewal; today: string }) {
  const name = stateName(r.code);
  const fee = lateFeeText(r);
  return (
    <li className="space-y-1 py-2 text-sm">
      <div className="flex flex-wrap justify-between gap-2">
        <span className="font-medium">{name}</span>
        {r.due && <span className="tabular-nums">{formatDate(r.due)}{r.approximate && " (approx.)"}</span>}
      </div>
      {r.due && r.bucket === "overdue" && <p className="text-clay">{daysBetween(r.due, today)} days late.{" "}
        {fee ? <>Estimated late fee: <strong>{fee}</strong></> : r.rule ? <>Late fee: {r.rule.lateFee.text}</> : null}</p>}
      {r.due && r.bucket === "soon" && <p>In {daysBetween(today, r.due)} days.{r.rule?.fee.renewalUsd != null && <> Renewal fee about {formatUsd(r.rule.fee.renewalUsd * 100, { whole: true })}.</>}</p>}
      {r.rule && r.bucket !== "missing" && <p className="text-ink/70">Bring: {r.rule.documents.join("; ")}</p>}
    </li>
  );
}

export function Calendar({ state, today }: { state: AppState; today: string }) {
  const list = renewals(state, RULES_BY_CODE, today);
  const events = icsEvents(list);

  function download() {
    downloadText("charity-renewals.ics", buildIcs(events, new Date()), "text/calendar");
  }

  return (
    <section aria-labelledby="cal-h" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="cal-h" className={h2}>4. Renewal calendar</h2>
        <button type="button" className={btn} onClick={download} disabled={events.length === 0}>Download .ics</button>
      </div>
      {list.length === 0 ? (
        <p className={`${card} text-sm text-ink/70`}>No registered states yet.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {GROUPS.map((g) => {
            const items = list.filter((r) => r.bucket === g.key);
            if (!items.length) return null;
            return (
              <div key={g.key} role="region" aria-label={g.title} className={`rounded-xl border p-4 ${g.tone}`}>
                <h3 className="font-semibold">{g.title} ({items.length})</h3>
                <ul className="divide-y divide-line/70">{items.map((r) => <Item key={r.code} r={r} today={today} />)}</ul>
              </div>
            );
          })}
        </div>
      )}
      <p className="text-xs text-ink/60">Late fee estimates count every started month after the due date at the state&apos;s flat monthly rate. States can add other penalties.</p>
    </section>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { localToday } from "@/lib/dates";
import { emptyLedger, jobOwedCents, overdueByCompany, paymentUnassignedCents, type Ledger } from "@/lib/ledger";
import { formatMoney } from "@/lib/money";
import { loadData, saveData } from "@/lib/storage";
import BackupTab from "./backup-tab";
import JobsTab from "./jobs-tab";
import OverdueTab from "./overdue-tab";
import PaymentsTab from "./payments-tab";

export type Notice = { kind: "ok" | "error"; text: string } | null;
export type TabProps = {
  ledger: Ledger;
  setLedger: (l: Ledger) => void;
  today: string;
  notify: (n: Notice) => void;
};

const TABS = ["jobs", "payments", "overdue", "backup"] as const;
type Tab = (typeof TABS)[number];

function storage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export default function Matcher() {
  const [ledger, setLedgerState] = useState<Ledger>(emptyLedger);
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState("");
  const [tab, setTab] = useState<Tab>("jobs");
  const [notice, setNotice] = useState<Notice>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setLedgerState(loadData(storage()));
    setToday(localToday());
    setLoaded(true);
    const t = setInterval(() => setToday(localToday()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (loaded) setSaveFailed(!saveData(storage(), ledger));
  }, [ledger, loaded]);

  const summary = useMemo(() => {
    const owed = ledger.jobs.reduce((t, j) => t + jobOwedCents(ledger, j), 0);
    const overdue = today ? overdueByCompany(ledger, today, ledger.settings.overdueDays).reduce((t, g) => t + g.jobs.length, 0) : 0;
    const toMatch = ledger.payments.filter((p) => paymentUnassignedCents(ledger, p.id) > 0).length;
    return { owed, overdue, toMatch };
  }, [ledger, today]);

  const props: TabProps = { ledger, setLedger: setLedgerState, today, notify: setNotice };
  const labels: Record<Tab, string> = {
    jobs: `Jobs (${ledger.jobs.length})`,
    payments: `Payments${summary.toMatch ? ` (${summary.toMatch} to match)` : ""}`,
    overdue: `Overdue${summary.overdue ? ` (${summary.overdue})` : ""}`,
    backup: "Backup",
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Signing Fee Matcher</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink/70">
          Log your loan signings, import deposits from your bank&apos;s CSV, and match each deposit to the jobs it pays — including
          batch payouts that cover several signings. Everything stays in this browser.
        </p>
        <dl className="mt-4 grid grid-cols-3 gap-2 sm:max-w-xl sm:gap-3">
          {[
            ["Owed to you", formatMoney(summary.owed), "text-ink"],
            ["Overdue jobs", String(summary.overdue), summary.overdue ? "text-brick" : "text-ink"],
            ["Deposits to match", String(summary.toMatch), summary.toMatch ? "text-amber" : "text-ink"],
          ].map(([k, v, c]) => (
            <div key={k} className="rounded-lg border border-ink/10 bg-white px-3 py-2">
              <dt className="text-xs text-ink/60">{k}</dt>
              <dd className={`text-lg font-semibold tabular-nums ${c}`}>{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      {saveFailed && (
        <p role="alert" className="mb-4 rounded-md border border-brick/30 bg-brick/5 px-3 py-2 text-sm text-brick">
          Couldn&apos;t save to this browser&apos;s storage (private mode or storage full). Export a backup before closing the tab.
        </p>
      )}
      {notice && (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          className={`mb-4 flex items-start justify-between gap-3 rounded-md border px-3 py-2 text-sm ${
            notice.kind === "error" ? "border-brick/30 bg-brick/5 text-brick" : "border-moss/30 bg-moss/5 text-moss"
          }`}
        >
          <span className="break-words">{notice.text}</span>
          <button className="shrink-0 underline" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      )}

      <div role="tablist" aria-label="Sections" className="mb-4 flex gap-1 overflow-x-auto border-b border-ink/10">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            id={`tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`panel-${t}`}
            onClick={() => {
              setTab(t);
              setNotice(null);
            }}
            className={`shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium ${
              tab === t ? "border-teal text-teal" : "border-transparent text-ink/60 hover:text-ink"
            }`}
          >
            {labels[t]}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {!loaded ? (
          <p className="text-sm text-ink/60">Loading…</p>
        ) : tab === "jobs" ? (
          <JobsTab {...props} />
        ) : tab === "payments" ? (
          <PaymentsTab {...props} />
        ) : tab === "overdue" ? (
          <OverdueTab {...props} />
        ) : (
          <BackupTab {...props} />
        )}
      </div>
    </main>
  );
}

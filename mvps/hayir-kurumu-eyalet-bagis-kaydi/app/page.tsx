"use client";
import { useCallback, useEffect, useState } from "react";
import { localToday } from "@/lib/dates";
import { RULES_VERIFIED_ON } from "@/lib/rules";
import { emptyState, loadState, saveState } from "@/lib/storage";
import type { AppState } from "@/lib/types";
import { Calendar } from "./calendar";
import { DataTools } from "./data-tools";
import { ImportDonations } from "./import-donations";
import { Registrations } from "./registrations";
import { RuleTable } from "./rule-table";
import { StatesTable } from "./states-table";

export type Update = (f: (s: AppState) => AppState) => void;

const store = () => {
  if (typeof window === "undefined") return undefined;
  try { return window.localStorage; } catch { return undefined; }
};

export default function Home() {
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    setState(loadState(store()));
    setToday(localToday());
    setReady(true);
    const t = setInterval(() => setToday(localToday()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (ready) setSaveFailed(!saveState(store(), state));
  }, [state, ready]);

  const update: Update = useCallback((f) => setState(f), []);

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Donor State Register</h1>
        <p className="max-w-3xl text-ink/80">
          Most US states want a charity registered before it asks their residents for money — and renewed every year, each on its own date.
          Start from where your donors actually live: upload your donation export, see which states pass their exemption limit,
          and keep every renewal on one calendar.
        </p>
        <p className="text-xs text-ink/60">
          Rules checked on {RULES_VERIFIED_ON} against the linked official pages. Not legal advice — confirm with the state before you file.
          Your data stays in this browser only.
        </p>
        {saveFailed && <p role="alert" className="text-sm text-clay">Could not save to this browser&apos;s storage. Changes will be lost on reload.</p>}
      </header>
      {!ready || !today ? <p>Loading…</p> : (
        <>
          <ImportDonations state={state} update={update} today={today} />
          <StatesTable state={state} update={update} today={today} />
          <Registrations state={state} update={update} today={today} />
          <Calendar state={state} today={today} />
          <DataTools state={state} update={update} />
          <RuleTable />
        </>
      )}
    </main>
  );
}

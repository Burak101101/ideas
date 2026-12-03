"use client";
import { useCallback, useEffect, useState } from "react";
import { localToday } from "@/lib/dates";
import { RULES_VERIFIED_ON } from "@/lib/rules";
import { emptyState, loadState, saveState } from "@/lib/storage";
import type { AppState } from "@/lib/types";
import { Countries } from "./countries";
import { Deadlines } from "./deadlines";
import { Orders } from "./orders";
import { Products } from "./products";
import { Registrations } from "./registrations";

const store = () => (typeof window === "undefined" ? undefined : (() => { try { return window.localStorage; } catch { return undefined; } })());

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

  const update = useCallback((f: (s: AppState) => AppState) => setState(f), []);

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Packaging Register Tracker</h1>
        <p className="max-w-3xl text-ink/80">
          Selling to consumers in several EU countries means a packaging registration, a scheme and a reporting date in each one.
          Keep the rules, your packaging weights, registration numbers and deadlines on one page.
        </p>
        <p className="text-xs text-ink/60">
          Rule summaries checked on {RULES_VERIFIED_ON} against the linked sources. Not legal advice — always confirm with the official source.
          Your data stays in this browser only.
        </p>
        {saveFailed && <p role="alert" className="text-sm text-clay">Could not save to this browser&apos;s storage. Changes will be lost on reload.</p>}
      </header>
      {!ready ? <p>Loading…</p> : (
        <>
          <Countries state={state} update={update} />
          <Products state={state} update={update} />
          <Orders state={state} update={update} today={today} />
          <Registrations state={state} update={update} />
          <Deadlines state={state} today={today} />
        </>
      )}
    </main>
  );
}

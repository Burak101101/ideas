"use client";
import { useEffect, useId, useState } from "react";
import type { Deadline } from "@/lib/dates";
import { localToday } from "@/lib/dates";
import { useSaveFailed } from "@/lib/store";

export function SaveWarning() {
  return useSaveFailed() ? (
    <p role="alert" className="bg-late px-4 py-2 text-center text-sm text-white print:hidden">
      This browser is not saving your changes (storage is full or blocked). Download a backup from the home page before closing.
    </p>
  ) : null;
}

/** Local date that moves on if the page stays open past midnight; "" until mounted. */
export function useToday(): string {
  const [today, setToday] = useState("");
  useEffect(() => {
    const tick = () => setToday(localToday());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);
  return today;
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  error?: string | null;
  type?: "text" | "date";
  rows?: number;
  numeric?: boolean;
  placeholder?: string;
}

export function Field({ label, value, onChange, hint, error, type = "text", rows, numeric, placeholder }: FieldProps) {
  const id = useId();
  const common = {
    id, value, placeholder, className: "field mt-1", "aria-invalid": Boolean(error), "aria-describedby": hint || error ? `${id}-h` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {rows ? <textarea rows={rows} maxLength={5000} {...common} /> : <input type={type} maxLength={type === "date" ? undefined : 300} inputMode={numeric ? "decimal" : undefined} {...common} />}
      {(error || hint) && <p id={`${id}-h`} className={`mt-1 text-xs ${error ? "text-late" : "text-soft"}`}>{error || hint}</p>}
    </div>
  );
}

const TONE = { none: "border-line text-soft", ok: "border-line", soon: "border-soon bg-[#fff4dd] text-soon", late: "border-late bg-[#fbeaea] text-late", sent: "border-fine text-fine" };

export function DeadlineTag({ d }: { d: Deadline }) {
  return <span data-level={d.level} className={`inline-block rounded border px-2 py-0.5 text-sm font-medium ${TONE[d.level]}`}>{d.label}</span>;
}

/** Two-step delete: the second click confirms. */
export function DeleteButton({ label, warning, onDelete }: { label: string; warning: string; onDelete: () => void }) {
  const [ask, setAsk] = useState(false);
  if (!ask) return <button type="button" className="btn text-late" onClick={() => setAsk(true)}>{label}</button>;
  return (
    <span role="alert" className="flex flex-wrap items-center gap-2 text-sm">
      {warning}
      <button type="button" className="btn border-late text-late" onClick={onDelete}>Yes, delete</button>
      <button type="button" className="btn" onClick={() => setAsk(false)}>Keep</button>
    </span>
  );
}

export function Missing({ what }: { what: string }) {
  return <p className="card">This {what} does not exist in this browser. It may have been deleted. <a className="link" href="/">Back to all leases</a></p>;
}

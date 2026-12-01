"use client";

import { useMemo, useState } from "react";
import { formatDate } from "@/lib/dates";
import { newId } from "@/lib/id";
import {
  companyKey,
  jobOwedCents,
  jobPaidCents,
  jobStatus,
  paidOn,
  removeJob,
  STATUS_LABEL,
  validateJob,
  type JobErrors,
  type JobInput,
  type JobStatus,
} from "@/lib/ledger";
import { centsToInput, formatMoney } from "@/lib/money";
import type { TabProps } from "./matcher";
import { btnDanger, btnGhost, btnPrimary, card, input, inputBase, label } from "./ui";

export const BADGE: Record<JobStatus, string> = {
  unpaid: "bg-brick/10 text-brick",
  partial: "bg-amber/10 text-amber",
  paid: "bg-moss/10 text-moss",
};

export default function JobsTab({ ledger, setLedger, today, notify }: TabProps) {
  const blank = (): JobInput => ({ date: today, company: "", orderNo: "", fee: "" });
  const [form, setForm] = useState<JobInput>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [errors, setErrors] = useState<JobErrors>({});
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [show, setShow] = useState<"all" | JobStatus>("all");
  const [q, setQ] = useState("");

  const companies = useMemo(() => {
    const m = new Map<string, string>();
    for (const j of ledger.jobs) m.set(companyKey(j.company), j.company);
    return [...m.values()].sort();
  }, [ledger.jobs]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ledger.jobs
      .map((j) => ({ job: j, status: jobStatus(ledger, j.id), owed: jobOwedCents(ledger, j), paidDate: paidOn(ledger, j) }))
      .filter((r) => show === "all" || r.status === show)
      .filter((r) => !needle || `${r.job.company} ${r.job.orderNo}`.toLowerCase().includes(needle))
      .sort((a, b) => b.job.date.localeCompare(a.job.date) || a.job.company.localeCompare(b.job.company));
  }, [ledger, show, q]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const { errors, job } = validateJob(form);
    if (job && editing) {
      const assigned = jobPaidCents(ledger, editing);
      if (job.feeCents < assigned)
        errors.fee = `${formatMoney(assigned)} of deposits is already assigned to this job. Unassign some first or enter at least that.`;
    }
    setErrors(errors);
    if (!job || Object.keys(errors).length) return;
    if (editing) {
      setLedger({ ...ledger, jobs: ledger.jobs.map((j) => (j.id === editing ? { ...job, id: editing } : j)) });
      notify({ kind: "ok", text: "Job updated." });
    } else {
      setLedger({ ...ledger, jobs: [...ledger.jobs, { ...job, id: newId() }] });
      notify(null);
    }
    setEditing(null);
    setForm({ ...blank(), date: job.date });
  }

  function startEdit(id: string) {
    const j = ledger.jobs.find((x) => x.id === id)!;
    setEditing(id);
    setErrors({});
    setForm({ date: j.date, company: j.company, orderNo: j.orderNo, fee: centsToInput(j.feeCents) });
    document.getElementById("job-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const field = (k: keyof JobInput, text: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="min-w-0">
      <label className={label} htmlFor={`job-${k}`}>
        {text}
      </label>
      <input
        id={`job-${k}`}
        className={`${input} ${errors[k] ? "border-brick" : ""}`}
        value={form[k]}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `job-${k}-err` : undefined}
        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        {...props}
      />
      {errors[k] && (
        <p id={`job-${k}-err`} className="mt-1 text-xs text-brick">
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <form id="job-form" aria-label="Job details" onSubmit={submit} noValidate className={card}>
        <h2 className="mb-3 text-lg font-semibold">{editing ? "Edit job" : "Log a signing"}</h2>
        <div className="grid gap-3 sm:grid-cols-[10rem_1fr_10rem_8rem]">
          {field("date", "Signing date", { type: "date" })}
          {field("company", "Company", { list: "company-list", autoComplete: "off", placeholder: "Signing service or title co." })}
          {field("orderNo", "Order # (optional)", { autoComplete: "off" })}
          {field("fee", "Fee ($)", { inputMode: "decimal", placeholder: "150" })}
        </div>
        <datalist id="company-list">
          {companies.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" className={btnPrimary}>
            {editing ? "Save changes" : "Add job"}
          </button>
          {editing && (
            <button
              type="button"
              className={btnGhost}
              onClick={() => {
                setEditing(null);
                setErrors({});
                setForm(blank());
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <section aria-labelledby="jobs-h" className={card}>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <h2 id="jobs-h" className="text-lg font-semibold">
            Your jobs
          </h2>
          <div className="flex flex-wrap gap-2">
            <label className="text-sm">
              <span className="sr-only">Search jobs</span>
              <input className={`${inputBase} mt-0 w-44`} placeholder="Search company or order #" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <label className="text-sm">
              <span className="sr-only">Show</span>
              <select className={`${inputBase} mt-0 w-auto`} value={show} onChange={(e) => setShow(e.target.value as typeof show)}>
                <option value="all">All jobs</option>
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partly paid</option>
                <option value="paid">Paid</option>
              </select>
            </label>
          </div>
        </div>
        {ledger.jobs.length === 0 ? (
          <p className="text-sm text-ink/60">No jobs yet. Log your signings above — date, company, order number and fee.</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-ink/60">No jobs match this filter.</p>
        ) : null}
        <ul aria-label="Jobs" className="divide-y divide-ink/10">
          {rows.map(({ job, status, owed, paidDate }) => (
            <li key={job.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="break-words font-medium">
                  {job.company}
                  {job.orderNo && <span className="ml-2 font-normal text-ink/60">#{job.orderNo}</span>}
                </p>
                <p className="text-sm text-ink/70">
                  {formatDate(job.date)} · {formatMoney(job.feeCents)}
                  {status === "partial" && <> · {formatMoney(owed)} owed</>}
                  {paidDate && <> · paid {formatDate(paidDate)}</>}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE[status]}`}>{STATUS_LABEL[status]}</span>
                {confirmId === job.id ? (
                  <>
                    <span className="text-xs text-ink/70">
                      {jobPaidCents(ledger, job.id) > 0 ? "Its assigned deposits will become unassigned." : "Delete this job?"}
                    </span>
                    <button
                      className={btnDanger}
                      onClick={() => {
                        setLedger(removeJob(ledger, job.id));
                        setConfirmId(null);
                        if (editing === job.id) {
                          setEditing(null);
                          setForm(blank());
                        }
                      }}
                    >
                      Confirm delete
                    </button>
                    <button className={btnGhost} onClick={() => setConfirmId(null)}>
                      Keep
                    </button>
                  </>
                ) : (
                  <>
                    <button className={btnGhost} onClick={() => startEdit(job.id)}>
                      Edit
                    </button>
                    <button className={btnDanger} onClick={() => setConfirmId(job.id)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

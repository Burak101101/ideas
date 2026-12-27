"use client";
import Link from "next/link";
import { useState } from "react";
import type { Result } from "@/lib/calc";
import { deadline, formatDate } from "@/lib/dates";
import { letterTemplate, missingForLetter, redate, withDate } from "@/lib/letter";
import { patchStatement } from "@/lib/state";
import { update } from "@/lib/store";
import type { Lease, Statement } from "@/lib/types";
import { Field } from "../../ui";

export function Letter({ lease, st, r, today }: { lease: Lease; st: Statement; r: Result; today: string }) {
  const [open, setOpen] = useState(Boolean(st.letterBase));
  const [status, setStatus] = useState("");
  const ready = r.diff !== null;
  const template = ready ? letterTemplate(lease, st, r, today) : "";
  const patch = (p: Partial<Statement>) => update((s) => patchStatement(s, st.id, p));
  const edited = st.letterBase !== "";
  const stale = edited && st.letterBase !== template;
  const text = edited ? st.letterText : withDate(template, today);
  const discard = () => patch({ letterText: "", letterBase: "", letterDate: "" });
  const redated = edited && !st.noticeSent && st.letterDate !== today ? redate(st.letterText, st.letterDate, today) : null;
  const missing = missingForLetter(lease, st);
  const late = deadline(lease, { ...st, noticeSent: "" }, st.noticeSent || today).level === "late";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied.");
    } catch {
      setStatus("The browser blocked copying. Select the text and copy it yourself.");
    }
  };

  return (
    <>
      <section className="card mt-5 print:hidden">
        <h2 className="text-lg font-semibold">Letter to the landlord</h2>
        {!ready ? (
          <p className="mt-2 text-sm text-soft">Available once the result above is complete.</p>
        ) : !open ? (
          <>
            <p className="mt-2 text-sm">{r.over > 0 ? "Lists each finding with its amount and asks for the supporting records." : "Nothing to dispute was found. The letter only asks for the supporting records."}</p>
            <button className="btn btn-main mt-3" onClick={() => setOpen(true)}>Create dispute letter</button>
          </>
        ) : (
          <>
            {missing.length > 0 && <p className="mt-2 text-sm text-soon">Still missing: {missing.join(", ")}. <Link className="link" href={`/lease/${lease.id}`}>Open the lease</Link></p>}
            {late && <p className="mt-2 text-sm text-late">The dispute period had already ended, so the letter does not say it is on time. Consider asking a lawyer whether you can still object.</p>}
            {stale && (
              <p role="alert" className="mt-2 text-sm text-late">The figures or names changed after you edited this letter. <button className="link" onClick={discard}>Discard edits and rebuild</button></p>
            )}
            {redated !== null && (
              <p role="alert" className="mt-2 text-sm text-soon">This letter is dated {formatDate(st.letterDate)}. <button className="link" onClick={() => patch({ letterText: redated, letterDate: today })}>Change it to today</button></p>
            )}
            <label htmlFor="letter" className="mt-3 block text-sm font-medium">Letter text (you can edit it)</label>
            <textarea id="letter" rows={24} className="field mt-1 leading-relaxed" value={text}
              onChange={(e) => patch({ letterText: e.target.value, letterBase: stale ? st.letterBase : template, letterDate: edited ? st.letterDate : today })} />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button className="btn btn-main" onClick={copy}>Copy text</button>
              <button className="btn" onClick={() => window.print()}>Print</button>
              {edited && !stale && <button className="btn" onClick={discard}>Discard edits</button>}
              <span role="status" className="text-sm">{status}</span>
            </div>
          </>
        )}
        <div className="mt-5 max-w-xs border-t border-line pt-4">
          <Field label="Date you sent the notice" type="date" value={st.noticeSent} onChange={(v) => patch({ noticeSent: v })} hint="Stops the deadline reminder for this statement." />
        </div>
      </section>
      {ready && open && <div data-testid="print-letter" className="hidden text-[11pt] leading-relaxed break-words whitespace-pre-wrap print:block">{text}</div>}
    </>
  );
}

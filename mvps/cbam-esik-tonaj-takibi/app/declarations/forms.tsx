"use client";

import { ActionForm } from "@/app/components/action-form";
import { addEntry, importCsv } from "@/app/actions";
import { btn, input, label } from "@/app/ui";

export function UploadForm({ year }: { year: number }) {
  return (
    <ActionForm action={importCsv} label="Upload CSV" className="flex flex-wrap items-end gap-3">
      {(_, pending) => (
        <>
          <input type="hidden" name="year" value={year} />
          <label className={`${label} min-w-0 flex-1`}>
            CSV file
            <input type="file" name="file" accept=".csv,.txt,text/csv" required className="block w-full min-w-0 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-stone-100 file:px-3 file:py-1.5 file:text-sm file:font-medium" />
          </label>
          <label className={`${label} min-w-0`}>
            Number format
            <select name="format" defaultValue="auto" className={`${input} w-full min-w-0`}>
              <option value="auto">Detect (ask if unclear)</option>
              <option value="dot-decimal">1,234.5 — point decimal</option>
              <option value="comma-decimal">1.234,5 — comma decimal</option>
            </select>
          </label>
          <button className={btn} disabled={pending}>
            {pending ? "Importing…" : `Import into ${year}`}
          </button>
        </>
      )}
    </ActionForm>
  );
}

export function AddForm({ year, defaultDate }: { year: number; defaultDate: string }) {
  return (
    <ActionForm action={addEntry} label="Add row" className="grid grid-cols-2 gap-3 sm:grid-cols-6 sm:items-end">
      {(v, pending) => (
        <>
          <input type="hidden" name="year" value={year} />
          <label className={`${label} min-w-0`}>
            Date
            <input name="date" type="date" required min={`${year}-01-01`} max={`${year}-12-31`} defaultValue={v?.date ?? defaultDate} className={`${input} w-full min-w-0`} />
          </label>
          <label className={`${label} min-w-0`}>
            Declaration no.
            <input name="declarationNo" maxLength={60} defaultValue={v?.declarationNo} className={`${input} w-full min-w-0`} />
          </label>
          <label className={`${label} min-w-0`}>
            CN code
            <input name="cnCode" required inputMode="numeric" placeholder="7318 15 90" maxLength={16} defaultValue={v?.cnCode} className={`${input} w-full min-w-0`} />
          </label>
          <label className={`${label} min-w-0`}>
            Net mass (kg)
            <input name="mass" required inputMode="decimal" placeholder="1000" maxLength={20} defaultValue={v?.mass} className={`${input} w-full min-w-0`} />
          </label>
          <label className={`${label} min-w-0`}>
            Broker
            <input name="broker" maxLength={80} defaultValue={v?.broker} className={`${input} w-full min-w-0`} />
          </label>
          <button className={`${btn} col-span-2 sm:col-span-1`} disabled={pending}>
            Add row
          </button>
        </>
      )}
    </ActionForm>
  );
}

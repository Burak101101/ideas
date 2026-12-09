"use client";

import { useOptimistic, useTransition } from "react";
import { setChecklist } from "@/app/actions";
import { CHECKLIST } from "@/lib/checklist";

export function Checklist({ year, done }: { year: number; done: string[] }) {
  const [, start] = useTransition();
  const [state, setOpt] = useOptimistic(done, (cur: string[], u: { key: string; on: boolean }) =>
    u.on ? [...new Set([...cur, u.key])] : cur.filter((k) => k !== u.key),
  );
  const count = CHECKLIST.filter((c) => state.includes(c.key)).length;
  return (
    <section aria-labelledby="cl-h" className="rounded-lg border border-amber-300 bg-amber-50 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="cl-h" className="font-semibold text-stone-900">
          Threshold checklist
        </h2>
        <span className="text-xs text-stone-600" data-testid="checklist-progress">
          {count} of {CHECKLIST.length} done
        </span>
      </div>
      <ul className="mt-3 space-y-3">
        {CHECKLIST.map((c) => {
          const on = state.includes(c.key);
          return (
            <li key={c.key}>
              <label className="flex cursor-pointer gap-3">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-teal-800"
                  checked={on}
                  onChange={(e) => {
                    const v = e.target.checked;
                    start(async () => {
                      setOpt({ key: c.key, on: v });
                      await setChecklist(year, c.key, v);
                    });
                  }}
                />
                <span>
                  <span className={`block text-sm font-medium ${on ? "text-stone-500 line-through" : "text-stone-900"}`}>{c.title}</span>
                  <span className="block text-xs text-stone-600">{c.detail}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-stone-500">General guidance, not legal advice. Confirm the steps with your customs adviser or national CBAM authority.</p>
    </section>
  );
}

"use client";

import { useActionState, type ReactNode } from "react";
import type { FormState } from "@/app/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  className?: string;
  label?: string;
  /** Receives values echoed back after a failed submit so the user doesn't retype. */
  children: (values: Record<string, string> | undefined, pending: boolean) => ReactNode;
};

export function ActionForm({ action, className, label, children }: Props) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  return (
    <form action={formAction} className={className} aria-label={label}>
      <div key={state.n ?? 0} className="contents">
        {children(state.error ? state.values : undefined, pending)}
      </div>
      {(state.error || state.ok) && (
        <div role={state.error ? "alert" : "status"} className={`basis-full text-sm ${state.error ? "text-red-700" : "text-emerald-800"}`}>
          <p>{state.error ?? state.ok}</p>
          {state.details && state.details.length > 0 && (
            <ul className="mt-1 list-disc pl-5 text-xs text-stone-600">
              {state.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}

"use client";

import { useActionState, type ReactNode } from "react";
import type { FormState } from "@/app/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  className?: string;
  label?: string;
  /** Receives the values echoed back after a failed submit so the user doesn't retype. */
  children: (values: Record<string, string> | undefined, pending: boolean) => ReactNode;
};

export function ActionForm({ action, className, label, children }: Props) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  return (
    <form action={formAction} className={className} aria-label={label}>
      <div key={state.n ?? 0} className="contents">
        {children(state.error ? state.values : undefined, pending)}
      </div>
      {state.error && (
        <p role="alert" className="basis-full text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && !state.error && (
        <p role="status" className="basis-full text-sm text-emerald-700">
          {state.ok}
        </p>
      )}
    </form>
  );
}

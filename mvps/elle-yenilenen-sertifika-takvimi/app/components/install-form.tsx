"use client";

import { ActionForm } from "./action-form";
import { markInstalled } from "@/app/actions";
import { btn, input } from "@/app/ui";

export function InstallForm({ deviceId, name, today }: { deviceId: number; name: string; today: string }) {
  return (
    <ActionForm action={markInstalled} label={`Install ${name}`} className="flex flex-wrap items-center gap-2">
      {(_, pending) => (
        <>
          <input type="hidden" name="id" value={deviceId} />
          <input type="date" name="installedOn" max={today} defaultValue={today} aria-label={`Installed on (${name})`} className={input} />
          <button type="submit" disabled={pending} className={btn}>
            Mark installed
          </button>
        </>
      )}
    </ActionForm>
  );
}

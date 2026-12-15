"use client";

import { ActionForm } from "./action-form";
import { setNewFingerprint } from "@/app/actions";
import { btnGhost, input } from "@/app/ui";

/** Records the replacement certificate's fingerprint for the open renewal window. */
export function NewFingerprintForm({ certId, name, current }: { certId: number; name: string; current: string }) {
  return (
    <ActionForm action={setNewFingerprint} label={`Replacement fingerprint for ${name}`} className="flex flex-wrap items-end gap-2">
      {(v, pending) => (
        <>
          <input type="hidden" name="id" value={certId} />
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-medium text-stone-700">
            Replacement certificate&apos;s SHA-256 fingerprint
            <input name="newFingerprint" defaultValue={v?.newFingerprint ?? current} placeholder="AB:CD:…" className={`${input} w-full font-mono`} />
          </label>
          <button type="submit" disabled={pending} className={btnGhost}>
            Save fingerprint
          </button>
        </>
      )}
    </ActionForm>
  );
}

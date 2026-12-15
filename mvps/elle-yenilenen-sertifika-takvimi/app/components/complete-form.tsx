"use client";

import { ActionForm } from "./action-form";
import { completeRenewal } from "@/app/actions";
import { btn, input, label } from "@/app/ui";

export function CompleteRenewalForm({ certId, suggested, name, fingerprint }: { certId: number; suggested: string; name: string; fingerprint: string }) {
  return (
    <ActionForm action={completeRenewal} label={`Complete renewal of ${name}`} className="grid gap-3 sm:grid-cols-3">
      {(v, pending) => (
        <>
          <input type="hidden" name="id" value={certId} />
          <label className={label}>
            New certificate expires on
            <input type="date" name="newExpiresOn" required defaultValue={v?.newExpiresOn ?? suggested} className={input} />
          </label>
          <label className={label}>
            DCV done on (if re-validated)
            <input type="date" name="newDcvOn" defaultValue={v?.newDcvOn ?? ""} className={input} />
          </label>
          <label className={label}>
            New SHA-256 fingerprint (optional, becomes the certificate in use)
            <input name="newFingerprint" defaultValue={v?.newFingerprint ?? fingerprint} className={`${input} font-mono`} />
          </label>
          <div className="sm:col-span-3">
            <button type="submit" disabled={pending} className={btn}>
              Complete renewal
            </button>
          </div>
        </>
      )}
    </ActionForm>
  );
}

"use client";

import { ActionForm } from "@/app/components/action-form";
import { saveProfile } from "@/app/actions";
import { btn, input, label } from "@/app/ui";

export function ProfileForm({ companyName, eori }: { companyName: string; eori: string }) {
  return (
    <ActionForm action={saveProfile} label="Importer details" className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      {(v, pending) => (
        <>
          <label className={`${label} min-w-0`}>
            Company name
            <input name="companyName" maxLength={120} defaultValue={v?.companyName ?? companyName} className={`${input} w-full min-w-0`} />
          </label>
          <label className={`${label} min-w-0`}>
            EORI number
            <input name="eori" maxLength={24} placeholder="DE123456789012345" defaultValue={v?.eori ?? eori} className={`${input} w-full min-w-0`} />
          </label>
          <button className={btn} disabled={pending}>
            Save details
          </button>
        </>
      )}
    </ActionForm>
  );
}

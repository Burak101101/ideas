"use client";

import { ActionForm } from "./action-form";
import type { FormState } from "@/app/actions";
import { btn, input, label } from "@/app/ui";

export type CertValues = {
  id?: number;
  commonName: string;
  expiresOn: string;
  dcvOn: string;
  lifetimeRule: string;
  windowDays: string;
  currentFingerprint: string;
  newFingerprint: string;
  notes: string;
};

export const EMPTY_CERT: CertValues = { commonName: "", expiresOn: "", dcvOn: "", lifetimeRule: "auto", windowDays: "30", currentFingerprint: "", newFingerprint: "", notes: "" };

export function CertForm({ action, initial, submit, name }: { action: (p: FormState, fd: FormData) => Promise<FormState>; initial: CertValues; submit: string; name: string }) {
  return (
    <ActionForm action={action} label={name} className="grid gap-3 sm:grid-cols-2">
      {(v, pending) => {
        const val = (k: keyof CertValues) => v?.[k] ?? String(initial[k] ?? "");
        return (
          <>
            {initial.id && <input type="hidden" name="id" value={initial.id} />}
            <label className={label}>
              Certificate name (common name)
              <input name="commonName" required maxLength={253} defaultValue={val("commonName")} placeholder="vpn.example.com" className={input} />
            </label>
            <label className={label}>
              Expires on
              <input name="expiresOn" type="date" required defaultValue={val("expiresOn")} className={input} />
            </label>
            <label className={label}>
              Last domain validation (DCV)
              <input name="dcvOn" type="date" defaultValue={val("dcvOn")} className={input} />
            </label>
            <label className={label}>
              Lifetime rule for renewals
              <select name="lifetimeRule" defaultValue={val("lifetimeRule")} className={input}>
                <option value="auto">Automatic (200 → 100 → 47 days on the industry dates)</option>
                <option value="200">200 days (still capped by the industry dates)</option>
                <option value="100">100 days</option>
                <option value="47">47 days</option>
              </select>
            </label>
            <label className={label}>
              Renewal window (days before expiry)
              <input name="windowDays" type="number" min={1} max={180} required defaultValue={val("windowDays")} className={input} />
            </label>
            <label className={label}>
              SHA-256 fingerprint of the certificate in use (optional)
              <input name="currentFingerprint" defaultValue={val("currentFingerprint")} placeholder="AB:CD:…" className={`${input} font-mono`} />
            </label>
            <label className={label}>
              SHA-256 fingerprint of the replacement certificate (optional, during renewal)
              <input name="newFingerprint" defaultValue={val("newFingerprint")} placeholder="AB:CD:…" className={`${input} font-mono`} />
            </label>
            <label className={`${label} sm:col-span-2`}>
              Notes
              <textarea name="notes" rows={2} maxLength={2000} defaultValue={val("notes")} className={input} />
            </label>
            <div className="sm:col-span-2">
              <button type="submit" disabled={pending} className={btn}>
                {submit}
              </button>
            </div>
          </>
        );
      }}
    </ActionForm>
  );
}

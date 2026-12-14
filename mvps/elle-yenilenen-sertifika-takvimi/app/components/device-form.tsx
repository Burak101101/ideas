"use client";

import { ActionForm } from "./action-form";
import type { FormState } from "@/app/actions";
import { btn, input, label } from "@/app/ui";

export type DeviceValues = { id?: number; certificateId?: number; client: string; name: string; host: string; port: string; steps: string; owner: string };
export const EMPTY_DEVICE: DeviceValues = { client: "", name: "", host: "", port: "443", steps: "", owner: "" };

export function DeviceForm({ action, initial, submit, name, clients }: { action: (p: FormState, fd: FormData) => Promise<FormState>; initial: DeviceValues; submit: string; name: string; clients: string[] }) {
  const listId = `clients-${initial.id ?? "new"}`;
  return (
    <ActionForm action={action} label={name} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {(v, pending) => {
        const val = (k: keyof DeviceValues) => v?.[k] ?? String(initial[k] ?? "");
        return (
          <>
            {initial.id && <input type="hidden" name="id" value={initial.id} />}
            {initial.certificateId && <input type="hidden" name="certificateId" value={initial.certificateId} />}
            <label className={label}>
              Client
              <input name="client" required maxLength={100} list={listId} defaultValue={val("client")} className={input} />
              <datalist id={listId}>
                {clients.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
            <label className={label}>
              Device name
              <input name="name" required maxLength={100} defaultValue={val("name")} placeholder="Front-desk printer" className={input} />
            </label>
            <label className={label}>
              Owner
              <input name="owner" maxLength={100} defaultValue={val("owner")} className={input} />
            </label>
            <label className={label}>
              Host (name or IP)
              <input name="host" defaultValue={val("host")} placeholder="10.0.0.5 or nas.example.com" className={input} />
            </label>
            <label className={label}>
              Port
              <input name="port" type="number" min={1} max={65535} defaultValue={val("port")} className={input} />
            </label>
            <label className={`${label} sm:col-span-2 lg:col-span-3`}>
              Installation steps (runbook)
              <textarea name="steps" rows={3} maxLength={5000} defaultValue={val("steps")} placeholder={"1. Open the admin page\n2. Upload the PFX\n3. Restart the web service"} className={input} />
            </label>
            <div className="sm:col-span-2 lg:col-span-3">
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

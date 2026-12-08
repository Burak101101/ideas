"use client";

import { ActionForm } from "@/app/components/action-form";
import { addMachine, updateMachine, deleteMachine, addMaterial, updateMaterial, deleteMaterial, saveSettings } from "@/app/actions";
import { btn, btnDanger, btnGhost, card, input, label } from "@/app/ui";

type Machine = { id: number; name: string; rate: string; used: number };
type Material = { id: number; name: string; unit: string; price: string; used: number };
type Settings = { shopName: string; shopContact: string; currencySymbol: string; validityDays: number };

export function Machines({ machines, symbol }: { machines: Machine[]; symbol: string }) {
  return (
    <section className={card} aria-labelledby="machines-h">
      <h2 id="machines-h" className="text-lg font-semibold">Machines & work centers</h2>
      <p className="mt-1 text-sm text-stone-600">Shop rate per hour (machine + operator + overhead). Quotes copy the rate when saved.</p>
      <ActionForm action={addMachine} label="Add machine" className="mt-4 flex flex-wrap items-end gap-3">
        {(v) => (
          <>
            <label className={label}>
              Name
              <input name="name" defaultValue={v?.name} placeholder="e.g. 3-axis mill" className={input} required />
            </label>
            <label className={label}>
              Rate ({symbol}/hour)
              <input name="rate" defaultValue={v?.rate} inputMode="decimal" placeholder="75" className={`${input} w-28`} required />
            </label>
            <button className={btn}>Add machine</button>
          </>
        )}
      </ActionForm>
      {machines.length === 0 ? (
        <p className="mt-4 text-sm text-stone-500">No machines yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-stone-100" aria-label="Machines">
          {machines.map((m) => (
            <li key={m.id} className="flex flex-wrap items-end gap-x-2 gap-y-1 py-2">
              <ActionForm action={updateMachine} label={`Edit ${m.name}`} className="flex flex-wrap items-end gap-2">
                {(v) => (
                  <>
                    <input type="hidden" name="id" value={m.id} />
                    <label className={label}>
                      <span className="sr-only">Name</span>
                      <input name="name" defaultValue={v?.name ?? m.name} aria-label={`Name of ${m.name}`} className={input} />
                    </label>
                    <label className={label}>
                      <span className="sr-only">Rate</span>
                      <span className="flex items-center gap-1 text-sm">
                        {symbol}
                        <input name="rate" defaultValue={v?.rate ?? m.rate} inputMode="decimal" aria-label={`Rate of ${m.name}`} className={`${input} w-24`} />
                        <span className="text-stone-500">/h</span>
                      </span>
                    </label>
                    <button className={btnGhost}>Save</button>
                  </>
                )}
              </ActionForm>
              <ActionForm action={deleteMachine} label={`Delete ${m.name}`} className="flex flex-wrap items-center gap-2 pb-1">
                {() => (
                  <>
                    <input type="hidden" name="id" value={m.id} />
                    {m.used > 0 ? (
                      <span className="text-xs text-stone-500">Used on {m.used} quote line(s)</span>
                    ) : (
                      <button className={`${btnDanger} px-2 py-0.5 text-xs`}>Delete</button>
                    )}
                  </>
                )}
              </ActionForm>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function Materials({ materials, symbol }: { materials: Material[]; symbol: string }) {
  return (
    <section className={card} aria-labelledby="materials-h">
      <h2 id="materials-h" className="text-lg font-semibold">Materials</h2>
      <p className="mt-1 text-sm text-stone-600">Your buying price per unit (kg, m, sheet, pc…).</p>
      <ActionForm action={addMaterial} label="Add material" className="mt-4 flex flex-wrap items-end gap-3">
        {(v) => (
          <>
            <label className={label}>
              Name
              <input name="name" defaultValue={v?.name} placeholder="e.g. 6061 aluminium bar" className={input} required />
            </label>
            <label className={label}>
              Unit
              <input name="unit" defaultValue={v?.unit ?? "kg"} className={`${input} w-20`} />
            </label>
            <label className={label}>
              Price ({symbol}/unit)
              <input name="price" defaultValue={v?.price} inputMode="decimal" placeholder="4" className={`${input} w-28`} required />
            </label>
            <button className={btn}>Add material</button>
          </>
        )}
      </ActionForm>
      {materials.length === 0 ? (
        <p className="mt-4 text-sm text-stone-500">No materials yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-stone-100" aria-label="Materials">
          {materials.map((m) => (
            <li key={m.id} className="flex flex-wrap items-end gap-x-2 gap-y-1 py-2">
              <ActionForm action={updateMaterial} label={`Edit ${m.name}`} className="flex flex-wrap items-end gap-2">
                {(v) => (
                  <>
                    <input type="hidden" name="id" value={m.id} />
                    <input name="name" defaultValue={v?.name ?? m.name} aria-label={`Name of ${m.name}`} className={input} />
                    <span className="flex items-center gap-1 text-sm">
                      {symbol}
                      <input name="price" defaultValue={v?.price ?? m.price} inputMode="decimal" aria-label={`Price of ${m.name}`} className={`${input} w-24`} />
                      /
                      <input name="unit" defaultValue={v?.unit ?? m.unit} aria-label={`Unit of ${m.name}`} className={`${input} w-16`} />
                    </span>
                    <button className={btnGhost}>Save</button>
                  </>
                )}
              </ActionForm>
              <ActionForm action={deleteMaterial} label={`Delete ${m.name}`} className="flex flex-wrap items-center gap-2 pb-1">
                {() => (
                  <>
                    <input type="hidden" name="id" value={m.id} />
                    {m.used > 0 ? (
                      <span className="text-xs text-stone-500">Used on {m.used} quote line(s)</span>
                    ) : (
                      <button className={`${btnDanger} px-2 py-0.5 text-xs`}>Delete</button>
                    )}
                  </>
                )}
              </ActionForm>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SettingsForm({ s }: { s: Settings }) {
  return (
    <section className={card} aria-labelledby="settings-h">
      <h2 id="settings-h" className="text-lg font-semibold">Shop details</h2>
      <p className="mt-1 text-sm text-stone-600">Shown on the printable quote.</p>
      <ActionForm action={saveSettings} label="Shop details" className="mt-4 grid gap-3 sm:grid-cols-2">
        {(v) => (
          <>
            <label className={label}>
              Shop name
              <input name="shopName" defaultValue={v?.shopName ?? s.shopName} className={input} />
            </label>
            <label className={label}>
              Contact (address, phone, email)
              <input name="shopContact" defaultValue={v?.shopContact ?? s.shopContact} className={input} />
            </label>
            <label className={label}>
              Currency symbol
              <input name="currencySymbol" defaultValue={v?.currencySymbol ?? s.currencySymbol} className={`${input} w-20`} />
            </label>
            <label className={label}>
              Quote valid for (days)
              <input name="validityDays" defaultValue={v?.validityDays ?? String(s.validityDays)} inputMode="numeric" className={`${input} w-20`} />
            </label>
            <div>
              <button className={btn}>Save details</button>
            </div>
          </>
        )}
      </ActionForm>
    </section>
  );
}

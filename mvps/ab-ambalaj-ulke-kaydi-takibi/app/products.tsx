"use client";
import { useState } from "react";
import { MATERIALS, MATERIAL_LABEL, type AppState, type Grams, type Product } from "@/lib/types";
import { btn, btnGhost, card, h2, input, label } from "./ui";

type Draft = { name: string; sku: string } & Record<keyof Grams, string>;
const blank: Draft = { name: "", sku: "", paper: "", plastic: "", glass: "", metal: "" };
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now() + Math.random()));

export function Products({ state, update }: { state: AppState; update: (f: (s: AppState) => AppState) => void }) {
  const [draft, setDraft] = useState<Draft>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = draft.name.trim();
    const sku = draft.sku.trim();
    if (!name) return setError("Give the product a name.");
    const clash = state.products.find((p) => p.id !== editing && (p.name.toLowerCase() === name.toLowerCase() || (sku && p.sku.toLowerCase() === sku.toLowerCase())));
    if (clash) return setError(`Another product already uses that ${clash.name.toLowerCase() === name.toLowerCase() ? "name" : "SKU"}.`);
    const grams = {} as Grams;
    for (const m of MATERIALS) {
      const raw = draft[m].trim().replace(",", ".");
      const v = raw === "" ? 0 : Number(raw);
      if (!Number.isFinite(v) || v < 0 || v > 1_000_000) return setError(`${MATERIAL_LABEL[m]} must be a weight in grams (0 or more).`);
      grams[m] = Math.round(v * 1000) / 1000;
    }
    if (MATERIALS.every((m) => grams[m] === 0)) return setError("Enter the packaging weight of at least one material.");
    const p: Product = { id: editing ?? newId(), name, sku, grams };
    update((s) => ({ ...s, products: editing ? s.products.map((x) => (x.id === editing ? p : x)) : [...s.products, p] }));
    setDraft(blank);
    setEditing(null);
    setError("");
  };

  const edit = (p: Product) => {
    setEditing(p.id);
    setDraft({ name: p.name, sku: p.sku, ...(Object.fromEntries(MATERIALS.map((m) => [m, p.grams[m] ? String(p.grams[m]) : ""])) as Record<keyof Grams, string>) });
    setError("");
  };
  const usedIn = (id: string) => state.orders.filter((o) => o.productId === id).length;

  return (
    <section aria-labelledby="products-h" className="space-y-4">
      <h2 id="products-h" className={h2}>2. Products and their packaging</h2>
      <form aria-label="Product details" onSubmit={submit} className={`${card} grid gap-3 sm:grid-cols-6`} noValidate>
        <p className="text-sm text-ink/80 sm:col-span-6">Weigh the packaging that ships with one unit (box, filler, tape, bottle…) and enter grams per material.</p>
        <div className="sm:col-span-4"><label className={label} htmlFor="p-name">Product name</label>
          <input id="p-name" className={input} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className={label} htmlFor="p-sku">SKU (optional)</label>
          <input id="p-sku" className={input} value={draft.sku} onChange={(e) => setDraft({ ...draft, sku: e.target.value })} /></div>
        {MATERIALS.map((m) => (
          <div key={m} className="sm:col-span-3">
            <label className={label} htmlFor={`p-${m}`}>{MATERIAL_LABEL[m]} (g)</label>
            <input id={`p-${m}`} inputMode="decimal" className={input} value={draft[m]} onChange={(e) => setDraft({ ...draft, [m]: e.target.value })} />
          </div>
        ))}
        {error && <p role="alert" className="text-sm text-clay sm:col-span-6">{error}</p>}
        <div className="flex gap-2 sm:col-span-6">
          <button className={btn} type="submit">{editing ? "Save product" : "Add product"}</button>
          {editing && <button type="button" className={btnGhost} onClick={() => { setEditing(null); setDraft(blank); setError(""); }}>Cancel</button>}
        </div>
      </form>
      {state.products.length > 0 && (
        <ul aria-label="Products" className="space-y-2">
          {state.products.map((p) => (
            <li key={p.id} className={`${card} flex flex-wrap items-center justify-between gap-2 py-3`}>
              <div>
                <span className="font-medium">{p.name}</span>{p.sku && <span className="ml-2 text-xs text-ink/60">SKU {p.sku}</span>}
                <div className="text-sm text-ink/70">{MATERIALS.filter((m) => p.grams[m]).map((m) => `${p.grams[m]} g ${MATERIAL_LABEL[m].toLowerCase()}`).join(" · ")}</div>
              </div>
              {confirmDel === p.id ? (
                <div className="flex items-center gap-2 text-sm">
                  <span>{usedIn(p.id) ? `Used in ${usedIn(p.id)} imported order rows. Delete anyway?` : "Delete?"}</span>
                  <button className={btnGhost} onClick={() => { update((s) => ({ ...s, products: s.products.filter((x) => x.id !== p.id), orders: s.orders.filter((o) => o.productId !== p.id) })); setConfirmDel(null); if (editing === p.id) { setEditing(null); setDraft(blank); } }}>Yes, delete</button>
                  <button className={btnGhost} onClick={() => setConfirmDel(null)}>Keep</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button className={btnGhost} onClick={() => edit(p)} aria-label={`Edit ${p.name}`}>Edit</button>
                  <button className={btnGhost} onClick={() => setConfirmDel(p.id)} aria-label={`Delete ${p.name}`}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

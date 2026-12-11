"use client";
import { useState } from "react";
import { emptyState, exportJson, importJson } from "@/lib/storage";
import type { AppState } from "@/lib/types";
import { downloadText } from "./download";
import type { Update } from "./page";
import { btnGhost, card, h2, label } from "./ui";

export function DataTools({ state, update }: { state: AppState; update: Update }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function onFile(f: File | undefined) {
    if (!f) return;
    const r = importJson(await f.text());
    if (!r.ok) { setMsg({ ok: false, text: r.error }); return; }
    update(() => r.state);
    setMsg({ ok: true, text: `Restored ${r.state.donations.length} donations and ${Object.keys(r.state.registrations).length} registrations.` });
  }

  function clear() {
    if (!window.confirm("Delete all donations and registrations from this browser? Export a backup first if you need it.")) return;
    update(() => emptyState());
    setMsg({ ok: true, text: "All data cleared." });
  }

  return (
    <section aria-labelledby="data-h" className="space-y-3">
      <h2 id="data-h" className={h2}>5. Backup</h2>
      <div className={`${card} space-y-3`}>
        <p className="text-sm text-ink/80">Everything is stored in this browser. Export a JSON backup to move it to another computer or keep a copy.</p>
        <div className="flex flex-wrap items-end gap-3">
          <button type="button" className={btnGhost} onClick={() => downloadText("donor-state-register-backup.json", exportJson(state, new Date()), "application/json")}>Export JSON</button>
          <div>
            <label htmlFor="backup" className={label}>Backup JSON file</label>
            <input id="backup" type="file" accept=".json,application/json" className="mt-1 block text-sm" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
          </div>
          <button type="button" className={`${btnGhost} text-clay`} onClick={clear}>Clear all data</button>
        </div>
        {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-forest" : "text-clay"}`}>{msg.text}</p>}
      </div>
    </section>
  );
}

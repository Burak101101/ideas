"use client";
import { useState } from "react";
import { POLICY_TYPES, type Claim, type WindowKind, type WindowStart } from "@/lib/claim";
import { validateClaimForm } from "@/lib/validate";

export type ClaimFields = Pick<Claim, "name" | "lossDate" | "policyType" | "windowKind" | "customDays" | "windowStart">;

export function ClaimForm({ initial, today, submitLabel, onSubmit, onCancel }: {
  initial?: ClaimFields; today: string; submitLabel: string;
  onSubmit: (f: ClaimFields) => string | null; onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [lossDate, setLossDate] = useState(initial?.lossDate ?? "");
  const [policyType, setPolicyType] = useState(initial?.policyType ?? POLICY_TYPES[0]);
  const [windowKind, setWindowKind] = useState<WindowKind>(initial?.windowKind ?? "180");
  const [customDays, setCustomDays] = useState(initial?.customDays ? String(initial.customDays) : "");
  const [windowStart, setWindowStart] = useState<WindowStart>(initial?.windowStart ?? "lastAcv");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateClaimForm({ name, lossDate, windowKind, customDays }, today);
    if (!v.ok) return setError(v.error);
    const err = onSubmit({ ...v.value, policyType, windowKind, windowStart });
    if (err) return setError(err);
    setError("");
    if (!initial) { setName(""); setLossDate(""); setCustomDays(""); }
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-3 sm:grid-cols-2" aria-label={submitLabel}>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="claim-name">Claim name</label>
        <input id="claim-name" className="field" value={name} maxLength={120} placeholder="e.g. 12 Oak St — hail, July 2026" onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="loss-date">Date of loss</label>
        <input id="loss-date" type="date" className="field" value={lossDate} max={today} onChange={(e) => setLossDate(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="policy-type">Policy type</label>
        <select id="policy-type" className="field" value={policyType} onChange={(e) => setPolicyType(e.target.value)}>
          {POLICY_TYPES.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="window-kind">Time limit to claim depreciation</label>
        <select id="window-kind" className="field" value={windowKind} onChange={(e) => setWindowKind(e.target.value as WindowKind)}>
          <option value="180">180 days</option>
          <option value="365">1 year</option>
          <option value="custom">Custom number of days</option>
        </select>
        {windowKind === "custom" && (
          <div className="mt-2">
            <label className="label" htmlFor="custom-days">Days</label>
            <input id="custom-days" inputMode="numeric" className="field" value={customDays} onChange={(e) => setCustomDays(e.target.value)} />
          </div>
        )}
      </div>
      <div>
        <label className="label" htmlFor="window-start">Clock starts from</label>
        <select id="window-start" className="field" value={windowStart} onChange={(e) => setWindowStart(e.target.value as WindowStart)}>
          <option value="lastAcv">Last ACV payment</option>
          <option value="loss">Date of loss</option>
        </select>
        <p className="mt-1 text-xs text-ink/60">Check the &ldquo;Loss Settlement&rdquo; section of your policy for the exact wording.</p>
      </div>
      {error && <p role="alert" className="text-sm text-brick sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn" type="submit">{submitLabel}</button>
        {onCancel && <button className="btn-ghost" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

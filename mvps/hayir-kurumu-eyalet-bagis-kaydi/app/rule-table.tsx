import { RULES, RULES_VERIFIED_ON } from "@/lib/rules";
import { stateName } from "@/lib/states";
import { card, h2 } from "./ui";

export function RuleTable() {
  const rules = [...RULES].sort((a, b) => stateName(a.code).localeCompare(stateName(b.code)));
  return (
    <section aria-labelledby="rules-h" className="space-y-3">
      <h2 id="rules-h" className={h2}>State rule table</h2>
      <p className="text-sm text-ink/80">
        {rules.length} states, checked {RULES_VERIFIED_ON}. Each line is a summary of the linked official page — rules and fees change, so open the source before filing.
        Other states are not covered yet.
      </p>
      <ul aria-label="Rule table" className="grid gap-3 md:grid-cols-2">
        {rules.map((r) => (
          <li key={r.code} aria-label={`${stateName(r.code)} rules`} className={`${card} space-y-1 text-sm`}>
            <h3 className="font-semibold">{stateName(r.code)}</h3>
            <p className="text-ink/70">{r.agency}</p>
            <p><span className="font-medium">Exemption:</span> {r.threshold ? r.threshold.text : "No size exemption"}</p>
            <p><span className="font-medium">Fee:</span> {r.fee.text}</p>
            <p><span className="font-medium">Late filing:</span> {r.lateFee.text}</p>
            <p><span className="font-medium">Renewal:</span> {r.renewalText}</p>
            <p><span className="font-medium">Documents:</span> {r.documents.join("; ")}</p>
            <p className="flex flex-wrap gap-x-3">
              <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="text-forest underline">Official source</a>
              {r.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="text-forest underline">{s.label}</a>)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

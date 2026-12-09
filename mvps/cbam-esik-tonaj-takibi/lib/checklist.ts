/** Steps to take when the 50 t threshold is at risk. Own wording; not legal advice. */
export const CHECKLIST = [
  { key: "apply", title: "Apply for authorised CBAM declarant status", detail: "Through the CBAM Registry / your national competent authority. Status is needed before the shipment that takes you past 50 t is imported." },
  { key: "brokers", title: "Tell every customs broker and forwarder", detail: "Share this year's running total and ask them not to clear CBAM goods for you without an authorisation number once you are near the limit." },
  { key: "suppliers", title: "List non-EU producers for this year's in-scope CN codes", detail: "One line per installation: supplier, country, CN code, tonnes this year." },
  { key: "emissions", title: "Request embedded-emissions data from each producer", detail: "Ask for installation-level data and production route. Producers can take months to answer — start now." },
  { key: "earlier", title: "Check how this year's earlier imports must be reported", detail: "Once over the threshold, confirm with your customs adviser which of this year's consignments go into the annual declaration." },
  { key: "records", title: "Keep declaration exports and the annual summary on file", detail: "Print the annual summary from this tool and store it with the broker exports it was built from." },
] as const;

export type ChecklistKey = (typeof CHECKLIST)[number]["key"];
export const isChecklistKey = (k: string): k is ChecklistKey => CHECKLIST.some((c) => c.key === k);

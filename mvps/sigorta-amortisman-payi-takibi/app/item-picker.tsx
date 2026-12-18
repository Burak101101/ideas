"use client";
import type { Item } from "@/lib/claim";

export function ItemPicker({ legend, items, value, onChange }: { legend: string; items: Item[]; value: string[]; onChange: (ids: string[]) => void }) {
  if (items.length === 0) return <p className="text-xs text-ink/60">Add line items first to link them.</p>;
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {items.map((i) => (
          <label key={i.id} className="flex items-center gap-1 text-sm">
            <input type="checkbox" checked={value.includes(i.id)}
              onChange={(e) => onChange(e.target.checked ? [...value, i.id] : value.filter((x) => x !== i.id))} />
            {i.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

import { periods, type Period } from "@/lib/spending";

export default function Periods({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div className="periods" role="group" aria-label="Show totals for">
      {periods.map((p) => (
        <button key={p} type="button" aria-pressed={p === value} onClick={() => onChange(p)}>{p}</button>
      ))}
    </div>
  );
}

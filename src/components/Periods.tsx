"use client";

import { useState } from "react";
import { anchorFor, hasEarlier, periodName, periods, type Entry, type Period } from "@/lib/spending";

// Which period is on screen, and how many steps back from today.
export function usePeriod(today: string) {
  const [state, setState] = useState<{ period: Period; back: number }>({ period: "Month", back: 0 });
  return {
    ...state,
    anchor: anchorFor(state.period, today, state.back),
    pick: (period: Period) => setState({ period, back: 0 }),
    step: (by: number) => setState((s) => ({ ...s, back: Math.max(0, s.back + by) })),
  };
}

export default function Periods({ view, entries }: { view: ReturnType<typeof usePeriod>; entries: Entry[] }) {
  return (
    <>
      <div className="periods" role="group" aria-label="Show totals for">
        {periods.map((p) => (
          <button key={p} type="button" aria-pressed={p === view.period} onClick={() => view.pick(p)}>{p}</button>
        ))}
      </div>
      {view.period !== "Lifetime" && (
        <div className="stepper">
          <button type="button" aria-label={`Previous ${view.period.toLowerCase()}`} disabled={!hasEarlier(entries, view.period, view.anchor)} onClick={() => view.step(1)}>‹</button>
          <span aria-live="polite">{periodName(view.period, view.anchor)}</span>
          <button type="button" aria-label={`Next ${view.period.toLowerCase()}`} disabled={view.back === 0} onClick={() => view.step(-1)}>›</button>
        </div>
      )}
    </>
  );
}

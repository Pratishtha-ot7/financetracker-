"use client";

import { useState } from "react";

const periods = [
  { name: "Week", saved: "Saved this week", graph: "Spending by day", columns: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  { name: "Month", saved: "Saved this month", graph: "Spending by week", columns: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5"] },
  { name: "Year", saved: "Saved this year", graph: "Spending by month", columns: ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"] },
  // Lifetime gets one column per year once there are real entries.
  { name: "Lifetime", saved: "Saved in your lifetime", graph: "Spending by year", columns: [String(new Date().getFullYear())] },
];

export default function Summary() {
  const [period, setPeriod] = useState(periods[1]);
  const columns = { gridTemplateColumns: `repeat(${period.columns.length}, 1fr)` };

  return (
    <>
      <div className="periods" role="group" aria-label="Show totals for">
        {periods.map((p) => (
          <button key={p.name} type="button" aria-pressed={p === period} onClick={() => setPeriod(p)}>
            {p.name}
          </button>
        ))}
      </div>

      <h1>{period.saved}</h1>
      {/* Real totals come from your transactions in Phase 3. */}
      <div className="balance">₹0</div>
      <p>Spent: ₹0</p>

      <h2>{period.graph}</h2>
      <div className="chart" style={columns} role="img" aria-label="No spending recorded" />
      <div className="labels" style={columns}>
        {period.columns.map((c, i) => <span key={i}>{c}</span>)}
      </div>
    </>
  );
}

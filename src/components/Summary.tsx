"use client";

import Link from "next/link";
import { useState } from "react";
import Entries from "./Entries";
import Periods from "./Periods";
import { graph, inPeriod, rupees, totals, type Entry, type Period } from "@/lib/spending";

const saved = { Week: "Saved this week", Month: "Saved this month", Year: "Saved this year", Lifetime: "Saved in your lifetime" };
const titles = { Week: "Spending by day", Month: "Spending by week", Year: "Spending by month", Lifetime: "Spending by year" };

export default function Summary({ entries, today }: { entries: Entry[]; today: string }) {
  const [period, setPeriod] = useState<Period>("Month");
  const sum = totals(inPeriod(entries, period, today));
  const bars = graph(entries, period, today);
  const tallest = Math.max(1, ...bars.map((b) => b.paise));
  const columns = { gridTemplateColumns: `repeat(${bars.length}, 1fr)` };

  return (
    <>
      <Periods value={period} onChange={setPeriod} />
      <h1>{saved[period]}</h1>
      <div className="balance">{rupees(sum.saved)}</div>
      <p>Spent: {rupees(sum.spent)}</p>
      <p><Link href="/add" className="add">Add entry</Link></p>

      <h2>{titles[period]}</h2>
      <div className="chart" style={columns} role="img" aria-label={bars.map((b) => `${b.label}: ${rupees(b.paise)}`).join(", ")}>
        {bars.map((b, i) => (
          <span key={i} title={rupees(b.paise)} style={{ height: `${(b.paise / tallest) * 100}%` }} />
        ))}
      </div>
      <div className="labels" style={columns}>
        {bars.map((b, i) => <span key={i}>{b.label}</span>)}
      </div>

      <h2>Latest entries</h2>
      <Entries entries={entries.slice(0, 5)} />
    </>
  );
}

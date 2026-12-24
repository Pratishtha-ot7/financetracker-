"use client";

import Link from "next/link";
import { useState } from "react";
import Entries from "./Entries";
import Periods, { usePeriod } from "./Periods";
import { boxes, inPeriod, periodName, rupees, totals, type Entry, type GroupBy } from "@/lib/spending";

const titles = { Week: "Spent this week", Month: "Spent this month", Year: "Spent this year", Lifetime: "Spent in your lifetime" };

export default function Spending({ entries, categories, today }: { entries: Entry[]; categories: string[]; today: string }) {
  const view = usePeriod(today);
  const { period, back, anchor } = view;
  const [by, setBy] = useState<GroupBy>("platform");
  const shown = inPeriod(entries, period, anchor);
  const total = totals(shown).spent;

  return (
    <>
      <Periods view={view} entries={entries} />
      <h1>{back === 0 ? titles[period] : period === "Week" ? "Spent that week" : `Spent in ${periodName(period, anchor)}`}</h1>
      <div className="balance">{rupees(total)}</div>
      <p><Link href="/add" className="add">Add entry</Link> <Link href="/paste">Paste bank SMS</Link></p>

      <div className="periods groupby" role="group" aria-label="Group spending by">
        {(["platform", "category"] as const).map((g) => (
          <button key={g} type="button" aria-pressed={g === by} onClick={() => setBy(g)}>By {g}</button>
        ))}
      </div>
      <ul className="boxes">
        {boxes(entries, shown, by, categories).map(([name, paise]) => (
          <li key={name}>
            <h2>{name}</h2>
            <strong>{rupees(paise)}</strong>
            <span className="share" style={{ width: `${total ? (paise / total) * 100 : 0}%` }} />
          </li>
        ))}
      </ul>

      <h2>Entries</h2>
      <Entries entries={shown} />
    </>
  );
}

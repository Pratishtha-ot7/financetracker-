"use client";

import Link from "next/link";
import Entries from "./Entries";
import Periods, { usePeriod } from "./Periods";
import { boxes, compare, graph, inPeriod, periodName, rupees, shortRupees, totals, type Entry } from "@/lib/spending";

const titles = { Week: "Spending by day", Month: "Spending by week", Year: "Spending by month", Lifetime: "Spending by year" };

export default function Summary({ entries, categories, today }: { entries: Entry[]; categories: string[]; today: string }) {
  const view = usePeriod(today);
  const { period, back, anchor } = view;
  const shown = inPeriod(entries, period, anchor);
  const sum = totals(shown);
  const bars = graph(entries, period, anchor);
  const tallest = Math.max(1, ...bars.map((b) => b.paise));
  const columns = { gridTemplateColumns: `repeat(${bars.length}, 1fr)` };
  const spentOn = boxes(entries, shown, "category", categories).filter(([, paise]) => paise > 0).sort((a, b) => b[1] - a[1]);

  const heading =
    period === "Lifetime" ? "Saved in your lifetime"
    : back === 0 ? `Saved this ${period.toLowerCase()}`
    : period === "Week" ? "Saved that week"
    : `Saved in ${periodName(period, anchor)}`;

  return (
    <>
      <Periods view={view} entries={entries} />
      <h1>{heading}</h1>
      <div className="balance">{rupees(sum.saved)}</div>
      <dl className="flow">
        <div><dt>Income</dt><dd>{rupees(sum.saved + sum.spent)}</dd></div>
        <div><dt>Spent</dt><dd>{rupees(sum.spent)}</dd></div>
      </dl>
      <p>{compare(entries, period, today, back)}</p>
      <p><Link href="/add" className="add">Add entry</Link> <Link href="/paste">Paste bank SMS</Link></p>

      <h2>{titles[period]}</h2>
      <div className="chart" style={columns} role="img" aria-label={bars.map((b) => `${b.label}: ${rupees(b.paise)}`).join(", ")}>
        {bars.map((b, i) => (
          <div key={i} title={`${b.label}: ${rupees(b.paise)}`}>
            {b.paise > 0 && <small>{shortRupees(b.paise)}</small>}
            <span style={{ height: `${(b.paise / tallest) * 130}px` }} />
          </div>
        ))}
      </div>
      <div className="labels" style={columns}>
        {bars.map((b, i) => <span key={i}>{b.label}</span>)}
      </div>

      <h2>Where it went</h2>
      {spentOn.length === 0 ? (
        <p>No spending in this period.</p>
      ) : (
        <ul className="categories">
          {spentOn.map(([name, paise]) => (
            <li key={name}>
              <span>{name}</span>
              <strong>{rupees(paise)} <small>{Math.round((paise / sum.spent) * 100) || "<1"}%</small></strong>
              <i style={{ width: `${(paise / spentOn[0][1]) * 100}%` }} />
            </li>
          ))}
        </ul>
      )}

      <h2>Latest entries</h2>
      <Entries entries={shown.slice(0, 5)} />
    </>
  );
}

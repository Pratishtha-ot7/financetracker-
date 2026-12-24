"use client";

import { useState, useSyncExternalStore } from "react";
import { rupees, summarise, todayInIndia, type Entry, type GroupBy, type Period } from "@/lib/spending";

const periods: Period[] = ["Week", "Month", "Year", "Lifetime"];
const titles = { Week: "Spent this week", Month: "Spent this month", Year: "Spent this year", Lifetime: "Spent in your lifetime" };
const starters = {
  platform: ["Blinkit", "Zomato", "Swiggy", "Uber", "Amazon", "Other"],
  category: ["Food", "Groceries", "Travel", "Shopping", "Bills", "Education", "Other"],
};

// Made-up figures, shown only when asked for. They are never saved.
function examples(today: string): Entry[] {
  const make = (platform: string, category: string, rupee: number): Entry => ({ date: today, platform, category, paise: rupee * 100 });
  return [make("Zomato", "Food", 640), make("Blinkit", "Groceries", 415), make("Uber", "Travel", 280), make("Zomato", "Food", 310), make("Amazon", "Shopping", 1299)];
}

export default function Spending({ entries = [] }: { entries?: Entry[] }) {
  const [period, setPeriod] = useState<Period>("Month");
  const [by, setBy] = useState<GroupBy>("platform");
  const [example, setExample] = useState(false);

  // The date is read in the browser, so it is never frozen when the app is built.
  const today = useSyncExternalStore(() => () => {}, () => todayInIndia(), () => "");
  const { total, rows } = summarise(example ? examples(today) : entries, period, by, today);
  // Every box keeps its place; new names are added at the end.
  const spent = new Map(rows);
  const names = [...new Set([...starters[by], ...spent.keys()])];

  return (
    <>
      <div className="periods" role="group" aria-label="Show spending for">
        {periods.map((p) => (
          <button key={p} type="button" aria-pressed={p === period} onClick={() => setPeriod(p)}>{p}</button>
        ))}
      </div>

      <h1>{titles[period]}</h1>
      <div className="balance">{rupees(total)}</div>
      {entries.length === 0 && (
        <p>
          {example ? "These are made-up figures. " : "No entries yet. "}
          <button type="button" className="link" onClick={() => setExample(!example)}>
            {example ? "Hide the example" : "See an example"}
          </button>
        </p>
      )}

      <div className="periods groupby" role="group" aria-label="Group spending by">
        {(["platform", "category"] as const).map((g) => (
          <button key={g} type="button" aria-pressed={g === by} onClick={() => setBy(g)}>By {g}</button>
        ))}
      </div>
      <ul className="boxes">
        {names.map((name) => {
          const paise = spent.get(name) ?? 0;
          return (
            <li key={name}>
              <h2>{name}</h2>
              <strong>{rupees(paise)}</strong>
              <span className="share" style={{ width: `${total ? (paise / total) * 100 : 0}%` }} />
            </li>
          );
        })}
      </ul>
    </>
  );
}

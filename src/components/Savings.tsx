"use client";

import { useState } from "react";
import ActionForm from "./ActionForm";
import Plant from "./Plant";
import { addContribution, addGoal, deleteGoal, removeContribution } from "@/app/actions";
import { monthlyNeeded, optionalSpent, percent, savedFor, type Goal } from "@/lib/savings";
import { rupees, type Entry } from "@/lib/spending";

const day = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function Savings({ goals, entries, optional, today }: { goals: Goal[]; entries: Entry[]; optional: string[]; today: string }) {
  const [picked, setPicked] = useState("");
  const goal = goals.find((g) => g.id === picked) ?? goals[0];
  const actual = goal ? savedFor(goal) : 0;
  const extra = goal ? optionalSpent(goal, entries, optional, today) : 0;

  return (
    <>
      <h1>Savings</h1>
      {goals.length === 0 && <p>No goals yet. Add what you are saving for below.</p>}

      {goals.map((g) => {
        const saved = savedFor(g);
        const monthly = monthlyNeeded(g, today);
        return (
          <section className="goal" key={g.id} aria-label={g.name}>
            <Plant percent={percent(saved, g.target)} />
            <div>
              <h2>{g.name}</h2>
              <p><strong>{rupees(saved)}</strong> of {rupees(g.target)} ({percent(saved, g.target)}%)</p>
              <p>
                {saved >= g.target ? "Goal complete."
                  : monthly ? `Save ${rupees(monthly)} a month to finish by ${day(g.deadline!)}.`
                  : g.deadline ? `The deadline of ${day(g.deadline)} has passed.`
                  : "No deadline."}
              </p>
              <ActionForm action={addContribution} button="Add money">
                <input type="hidden" name="goal" value={g.id} />
                <label>Amount set aside<input name="amount" inputMode="decimal" required /></label>
              </ActionForm>
              <details>
                <summary>History and delete</summary>
                <ul className="history">
                  {g.contributions.map((c) => (
                    <li key={c.id}>
                      {day(c.date)}: {rupees(c.paise)}{" "}
                      <button type="button" className="link" onClick={() => removeContribution(c.id)}>Remove</button>
                    </li>
                  ))}
                </ul>
                <button type="button" className="link" onClick={() => { if (window.confirm(`Delete the goal "${g.name}" and its history?`)) deleteGoal(g.id); }}>
                  Delete this goal
                </button>
              </details>
            </div>
          </section>
        );
      })}

      {goal && (
        <>
          <h2>If you had not spent</h2>
          <label className="form">
            Compare with
            <select value={goal.id} onChange={(e) => setPicked(e.target.value)}>
              {goals.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>
          <table className="whatif">
            <tbody>
              <tr><td>Actually saved</td><td className="money">{rupees(actual)}</td><td className="money">{percent(actual, goal.target)}%</td></tr>
              <tr><td>Optional spending since {day(goal.start)}</td><td className="money">{rupees(extra)}</td><td className="money" /></tr>
              <tr><td>If you had not spent it</td><td className="money">{rupees(actual + extra)}</td><td className="money">{percent(actual + extra, goal.target)}%</td></tr>
            </tbody>
          </table>
          <p>Optional categories: {optional.join(", ") || "none"}. Change them in Settings.</p>
        </>
      )}

      <h2>New goal</h2>
      <ActionForm action={addGoal} button="Create goal">
        <label>Saving for<input name="name" maxLength={40} required /></label>
        <label>Target in rupees<input name="target" inputMode="decimal" required /></label>
        <label>Compare spending from<input name="start" type="date" defaultValue={`${today.slice(0, 7)}-01`} max={today} required /></label>
        <label>Deadline (optional)<input name="deadline" type="date" min={today} /></label>
      </ActionForm>
    </>
  );
}

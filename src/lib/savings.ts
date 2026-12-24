import { rupees, type Entry } from "./spending";

export type Goal = {
  id: string;
  name: string;
  target: number; // paise
  start: string;
  deadline: string | null;
  contributions: { id: string; paise: number; date: string }[];
};

export const savedFor = (goal: Goal) => goal.contributions.reduce((sum, c) => sum + c.paise, 0);

export const percent = (paise: number, target: number) => Math.min(100, Math.floor((paise / target) * 100));

// How much to put aside each month, counting this month and the deadline month.
export function monthlyNeeded(goal: Goal, today: string) {
  const left = goal.target - savedFor(goal);
  if (left <= 0 || !goal.deadline || goal.deadline < today) return null;
  const month = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7));
  return Math.ceil(left / (month(goal.deadline) - month(today) + 1) / 100) * 100;
}

// Optional spending since the goal started.
export function optionalSpent(goal: Goal, entries: Entry[], optional: string[], today: string) {
  return entries
    .filter((e) => e.type === "EXPENSE" && optional.includes(e.category) && e.date >= goal.start && e.date <= today)
    .reduce((sum, e) => sum + e.paise, 0);
}

export type Budget = { id: string; category: string; limit: number; seen80: string | null; seen100: string | null };

// Warnings for this month that have not been dismissed yet.
export function budgetWarnings(budgets: Budget[], entries: Entry[], today: string) {
  const month = today.slice(0, 7);
  return budgets.flatMap((b) => {
    const spent = entries
      .filter((e) => e.type === "EXPENSE" && e.category === b.category && e.date.startsWith(month) && e.date <= today)
      .reduce((sum, e) => sum + e.paise, 0);
    const level = spent >= b.limit ? 100 : spent * 100 >= b.limit * 80 ? 80 : 0;
    if (!level || (level === 100 ? b.seen100 : b.seen80) === month) return [];
    const text =
      level === 100
        ? `${b.category}: you have ${spent > b.limit ? "gone over" : "reached"} your ${rupees(b.limit)} limit (${rupees(spent)} spent).`
        : `${b.category}: you have used ${Math.floor((spent / b.limit) * 100)}% of your ${rupees(b.limit)} limit.`;
    return [{ id: b.id, level, text }];
  });
}

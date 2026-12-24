import "server-only";
import { db } from "./db";
import { requireUser } from "./session";
import { todayInIndia, type Entry } from "./spending";
import type { Budget, Goal } from "./savings";

// Every query here is limited to the signed-in user.
export async function loadBook() {
  const user = await requireUser();
  const [rows, categories] = await Promise.all([
    db.transaction.findMany({
      where: { userId: user.id },
      include: { category: true },
      orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }],
    }),
    db.category.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } }),
  ]);
  const entries: Entry[] = rows.map((r) => ({
    id: r.id,
    type: r.type,
    date: todayInIndia(r.occurredAt),
    paise: Number(r.amountPaise),
    name: r.merchant ?? "",
    category: r.category?.name ?? "Other",
  }));
  // Rows are newest first, so the first balance found is the latest one.
  const latest = rows.find((r) => r.balancePaise !== null);
  const balance = latest ? { paise: Number(latest.balancePaise), at: latest.occurredAt.toISOString() } : null;
  return { entries, categories, balance, today: todayInIndia() };
}

export async function loadPlans() {
  const user = await requireUser();
  const [goalRows, budgetRows] = await Promise.all([
    db.savingsGoal.findMany({ where: { userId: user.id }, include: { contributions: { orderBy: { savedAt: "desc" } } }, orderBy: { name: "asc" } }),
    db.budget.findMany({ where: { userId: user.id }, include: { category: true } }),
  ]);
  const goals: Goal[] = goalRows.map((g) => ({
    id: g.id,
    name: g.name,
    target: Number(g.targetPaise),
    start: g.startDate.toISOString().slice(0, 10),
    deadline: g.deadline?.toISOString().slice(0, 10) ?? null,
    contributions: g.contributions.map((c) => ({ id: c.id, paise: Number(c.amountPaise), date: todayInIndia(c.savedAt) })),
  }));
  const budgets: Budget[] = budgetRows.map((b) => ({
    id: b.id,
    category: b.category.name,
    limit: Number(b.monthlyPaise),
    seen80: b.alerted80For,
    seen100: b.alerted100For,
  }));
  return { goals, budgets };
}

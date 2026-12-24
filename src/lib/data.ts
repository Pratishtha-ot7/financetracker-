import "server-only";
import { db } from "./db";
import { requireUser } from "./session";
import { todayInIndia, type Entry } from "./spending";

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
  return { entries, categories, today: todayInIndia() };
}

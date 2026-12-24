"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { cleanName, todayInIndia, toPaise, usualCategory } from "@/lib/spending";

// Anything sent from the browser can be changed by the sender, so it is all checked here.
export async function saveEntry(form: FormData): Promise<string | void> {
  const user = await requireUser();
  const text = (key: string) => String(form.get(key) ?? "").trim();

  const id = text("id");
  const type = text("type");
  if (type !== "EXPENSE" && type !== "INCOME" && type !== "TRANSFER") return "Choose what kind of entry this is.";
  const paise = toPaise(text("amount"));
  if (!paise) return "Type an amount above zero, such as 250 or 99.50.";
  const date = text("date");
  const occurredAt = new Date(`${date}T12:00:00+05:30`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(occurredAt.getTime()) || todayInIndia(occurredAt) !== date || date < "2000-01-01" || date > todayInIndia())
    return "Choose a date that is not in the future.";
  const merchant = cleanName(text("name").slice(0, 80));
  if (!merchant) return "Say who this was with.";

  const old = id ? await db.transaction.findFirst({ where: { id, userId: user.id } }) : null;
  if (id && !old) return "That entry was not found.";

  let categoryId: string | null = null;
  if (type === "EXPENSE") {
    const rule = { userId_merchant: { userId: user.id, merchant: merchant.toLowerCase() } };
    const chosen = text("category");
    if (chosen) {
      const category = await db.category.findFirst({ where: { id: chosen, userId: user.id } });
      if (!category) return "That category was not found.";
      categoryId = category.id;
      // Remember it when you pick something for a new entry, or change an old one.
      if (!old || old.categoryId !== category.id) {
        await db.merchantRule.upsert({
          where: rule,
          create: { userId: user.id, merchant: merchant.toLowerCase(), categoryId },
          update: { categoryId },
        });
      }
    } else {
      const remembered = await db.merchantRule.findUnique({ where: rule });
      const usual = await db.category.findFirst({ where: { userId: user.id, name: usualCategory(merchant) } });
      categoryId = remembered?.categoryId ?? usual?.id ?? null;
    }
  }

  const data = { type: type as "EXPENSE" | "INCOME" | "TRANSFER", amountPaise: BigInt(paise), merchant, categoryId, occurredAt };
  if (id) await db.transaction.updateMany({ where: { id, userId: user.id }, data });
  else await db.transaction.create({ data: { ...data, userId: user.id } });
  revalidatePath("/", "layout");
}

export async function deleteEntry(id: string): Promise<void> {
  const user = await requireUser();
  await db.transaction.deleteMany({ where: { id: String(id), userId: user.id } });
  revalidatePath("/", "layout");
}

export async function addCategory(form: FormData): Promise<string | void> {
  const user = await requireUser();
  const name = String(form.get("name") ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
  if (!name) return "Type a name for the category.";
  const same = await db.category.findFirst({ where: { userId: user.id, name: { equals: name, mode: "insensitive" } } });
  if (same) return "You already have that category.";
  await db.category.create({ data: { userId: user.id, name, isOptional: form.get("optional") === "on" } });
  revalidatePath("/", "layout");
}

const isDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().startsWith(date);

export async function addGoal(form: FormData): Promise<string | void> {
  const user = await requireUser();
  const name = String(form.get("name") ?? "").trim().slice(0, 40);
  const target = toPaise(String(form.get("target") ?? ""));
  const start = String(form.get("start") ?? "");
  const deadline = String(form.get("deadline") ?? "");
  if (!name) return "Say what you are saving for.";
  if (!target) return "Type a target above zero.";
  if (!isDate(start) || start > todayInIndia() || start < "2000-01-01") return "Choose a start date that is not in the future.";
  if (deadline && (!isDate(deadline) || deadline < todayInIndia())) return "Choose a deadline from today onwards.";
  await db.savingsGoal.create({
    data: { userId: user.id, name, targetPaise: BigInt(target), startDate: new Date(start), deadline: deadline ? new Date(deadline) : null },
  });
  revalidatePath("/", "layout");
}

export async function deleteGoal(id: string): Promise<void> {
  const user = await requireUser();
  await db.savingsGoal.deleteMany({ where: { id: String(id), userId: user.id } });
  revalidatePath("/", "layout");
}

export async function addContribution(form: FormData): Promise<string | void> {
  const user = await requireUser();
  const paise = toPaise(String(form.get("amount") ?? ""));
  if (!paise) return "Type an amount above zero.";
  const goal = await db.savingsGoal.findFirst({ where: { id: String(form.get("goal")), userId: user.id } });
  if (!goal) return "That goal was not found.";
  await db.contribution.create({ data: { userId: user.id, goalId: goal.id, amountPaise: BigInt(paise) } });
  revalidatePath("/", "layout");
}

export async function removeContribution(id: string): Promise<void> {
  const user = await requireUser();
  await db.contribution.deleteMany({ where: { id: String(id), userId: user.id } });
  revalidatePath("/", "layout");
}

// Whether a category is optional, and its monthly limit.
export async function saveCategory(form: FormData): Promise<string | void> {
  const user = await requireUser();
  const category = await db.category.findFirst({ where: { id: String(form.get("id")), userId: user.id } });
  if (!category) return "That category was not found.";
  const text = String(form.get("limit") ?? "").trim();
  const limit = text ? toPaise(text) : null;
  if (text && !limit) return "Type a limit above zero, or leave it empty.";
  await db.category.update({ where: { id: category.id }, data: { isOptional: form.get("optional") === "on" } });
  const where = { userId_categoryId: { userId: user.id, categoryId: category.id } };
  if (!limit) {
    await db.budget.deleteMany({ where: { userId: user.id, categoryId: category.id } });
  } else {
    const old = await db.budget.findUnique({ where });
    // A new limit can warn again this month.
    const reset = old && Number(old.monthlyPaise) !== limit ? { alerted80For: null, alerted100For: null } : {};
    await db.budget.upsert({
      where,
      create: { userId: user.id, categoryId: category.id, monthlyPaise: BigInt(limit) },
      update: { monthlyPaise: BigInt(limit), ...reset },
    });
  }
  revalidatePath("/", "layout");
  return "Saved.";
}

export async function dismissWarning(id: string, level: number): Promise<void> {
  const user = await requireUser();
  const month = todayInIndia().slice(0, 7);
  await db.budget.updateMany({
    where: { id: String(id), userId: user.id },
    data: level === 100 ? { alerted80For: month, alerted100For: month } : { alerted80For: month },
  });
  revalidatePath("/", "layout");
}

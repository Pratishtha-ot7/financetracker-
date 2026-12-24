export type Entry = {
  date: string; // YYYY-MM-DD in India time
  platform: string;
  category: string;
  paise: number; // spending only
};

export type Period = "Week" | "Month" | "Year" | "Lifetime";
export type GroupBy = "platform" | "category";

export function todayInIndia(now = new Date()) {
  return now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

// First day of the current period. Weeks start on Monday.
function startOf(period: Period, today: string) {
  if (period === "Lifetime") return "";
  if (period === "Year") return `${today.slice(0, 4)}-01-01`;
  if (period === "Month") return `${today.slice(0, 7)}-01`;
  const day = new Date(`${today}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

// Total and per-group spending, biggest first.
export function summarise(entries: Entry[], period: Period, by: GroupBy, today: string) {
  const from = startOf(period, today);
  const groups = new Map<string, number>();
  let total = 0;
  for (const e of entries) {
    if (e.date < from || e.date > today) continue;
    groups.set(e[by], (groups.get(e[by]) ?? 0) + e.paise);
    total += e.paise;
  }
  return { total, rows: [...groups].sort((a, b) => b[1] - a[1]) };
}

export function rupees(paise: number) {
  return (paise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: paise % 100 ? 2 : 0, minimumFractionDigits: paise % 100 ? 2 : 0 });
}

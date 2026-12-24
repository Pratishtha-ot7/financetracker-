// Plain calculations, with no database or browser code, so they are easy to test.
export type Kind = "EXPENSE" | "INCOME" | "TRANSFER";

export type Entry = {
  id: string;
  type: Kind;
  date: string; // YYYY-MM-DD in India time
  paise: number;
  name: string; // who was paid, or who paid you
  category: string;
};

export type Period = "Week" | "Month" | "Year" | "Lifetime";
export type GroupBy = "platform" | "category";

export const periods: Period[] = ["Week", "Month", "Year", "Lifetime"];
export const starterPlatforms = ["Blinkit", "Zomato", "Swiggy", "Uber", "Amazon"];

const known: [RegExp, string, string][] = [
  [/blinkit|grofers/, "Blinkit", "Groceries"],
  [/zomato/, "Zomato", "Food"],
  [/swiggy/, "Swiggy", "Food"],
  [/\buber\b/, "Uber", "Travel"],
  [/amazon/, "Amazon", "Shopping"],
  [/zepto/, "Zepto", "Groceries"],
  [/bigbasket/, "BigBasket", "Groceries"],
  [/flipkart/, "Flipkart", "Shopping"],
  [/myntra/, "Myntra", "Shopping"],
  [/\bola\b/, "Ola", "Travel"],
  [/rapido/, "Rapido", "Travel"],
];

// "UPI-BLINKIT COMMERCE" becomes "Blinkit".
export function cleanName(raw: string) {
  const text = raw.replace(/^\s*(upi|pos|imps|neft)\s*[-\/:]\s*/i, "").replace(/\s+/g, " ").trim();
  const match = known.find(([pattern]) => pattern.test(text.toLowerCase()));
  if (match) return match[1];
  return text.toLowerCase().replace(/(^| )\p{L}/gu, (c) => c.toUpperCase());
}

export function usualCategory(name: string) {
  return known.find(([, platform]) => platform === name)?.[2] ?? "Other";
}

// Turns "1,234.5" into paise without rounding errors. Returns null if it is not a sensible amount.
export function toPaise(text: string) {
  const match = /^(\d{1,9})(\.\d{1,2})?$/.exec(text.replace(/[,\s₹]/g, ""));
  if (!match) return null;
  const paise = Number(match[1]) * 100 + Number((match[2] ?? ".").slice(1).padEnd(2, "0"));
  return paise > 0 ? paise : null;
}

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

export function inPeriod(entries: Entry[], period: Period, today: string) {
  const from = startOf(period, today);
  return entries.filter((e) => e.date >= from && e.date <= today);
}

// Transfers between your own accounts count as neither income nor spending.
export function totals(entries: Entry[]) {
  let spent = 0;
  let income = 0;
  for (const e of entries) {
    if (e.type === "EXPENSE") spent += e.paise;
    if (e.type === "INCOME") income += e.paise;
  }
  return { spent, saved: income - spent };
}

// A new platform earns its own box after 3 payments within 30 days, and then keeps it.
export function frequentPlatforms(entries: Entry[]) {
  const days = new Map<string, number[]>();
  for (const e of entries) {
    if (e.type !== "EXPENSE") continue;
    days.set(e.name, [...(days.get(e.name) ?? []), Date.parse(e.date) / 86_400_000]);
  }
  const extra: string[] = [];
  for (const [name, list] of days) {
    list.sort((a, b) => a - b);
    const often = list.some((day, i) => i >= 2 && day - list[i - 2] < 30);
    if (often && !starterPlatforms.includes(name)) extra.push(name);
  }
  return [...starterPlatforms, ...extra.filter((n) => n !== "Other")];
}

export function boxes(all: Entry[], shown: Entry[], by: GroupBy, categories: string[]): [string, number][] {
  const names = by === "platform" ? [...frequentPlatforms(all), "Other"] : categories;
  const sums = new Map(names.map((n) => [n, 0]));
  for (const e of shown) {
    if (e.type !== "EXPENSE") continue;
    const key = by === "category" ? e.category : sums.has(e.name) ? e.name : "Other";
    sums.set(key, (sums.get(key) ?? 0) + e.paise);
  }
  return [...sums];
}

// Columns of the graph: days, weeks of the month, months or years.
export function graph(entries: Entry[], period: Period, today: string) {
  const spending = inPeriod(entries, period, today).filter((e) => e.type === "EXPENSE");
  let labels: string[];
  let index: (date: string) => number;
  if (period === "Week") {
    labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    index = (d) => (new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7;
  } else if (period === "Month") {
    labels = ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5"];
    index = (d) => Math.floor((Number(d.slice(8)) - 1) / 7);
  } else if (period === "Year") {
    labels = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
    index = (d) => Number(d.slice(5, 7)) - 1;
  } else {
    const first = Math.min(Number(today.slice(0, 4)), ...spending.map((e) => Number(e.date.slice(0, 4))));
    labels = Array.from({ length: Number(today.slice(0, 4)) - first + 1 }, (_, i) => String(first + i));
    index = (d) => Number(d.slice(0, 4)) - first;
  }
  const values = labels.map(() => 0);
  for (const e of spending) values[index(e.date)] += e.paise;
  return labels.map((label, i) => ({ label, paise: values[i] }));
}

export function rupees(paise: number) {
  const digits = paise % 100 ? 2 : 0;
  return (paise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: digits, maximumFractionDigits: digits });
}

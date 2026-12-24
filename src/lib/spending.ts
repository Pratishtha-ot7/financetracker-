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
  [/redbus/, "RedBus", "Travel"],
  [/^bharatpe shop$/, "BharatPe shop", "Other"],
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

const iso = (d: Date) => d.toISOString().slice(0, 10);
const at = (date: string) => new Date(`${date}T00:00:00Z`);

// The last day of the period that is `back` steps before the current one.
// For the current period (back = 0) it is today.
export function anchorFor(period: Period, today: string, back: number) {
  if (back === 0 || period === "Lifetime") return today;
  const now = at(today);
  if (period === "Week") {
    now.setUTCDate(now.getUTCDate() - ((now.getUTCDay() + 6) % 7) + 6 - 7 * back);
    return iso(now);
  }
  if (period === "Month") return iso(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back + 1, 0)));
  return `${now.getUTCFullYear() - back}-12-31`;
}

export function periodName(period: Period, anchor: string) {
  const format = (d: Date, options: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-IN", { ...options, timeZone: "UTC" });
  if (period === "Lifetime") return "All time";
  if (period === "Year") return anchor.slice(0, 4);
  if (period === "Month") return format(at(anchor), { month: "long", year: "numeric" });
  const from = at(startOf(period, anchor));
  const to = new Date(from.getTime() + 6 * 86_400_000);
  return `${format(from, { day: "numeric", month: "short" })} to ${format(to, { day: "numeric", month: "short", year: "numeric" })}`;
}

// Spending compared with the period before. An unfinished period is compared
// with the same number of days of the earlier one, so the comparison is fair.
export function compare(entries: Entry[], period: Period, today: string, back: number) {
  if (period === "Lifetime") return "";
  const anchor = anchorFor(period, today, back);
  const earlierEnd = anchorFor(period, today, back + 1);
  let until = earlierEnd;
  if (back === 0) {
    const days = at(today).getTime() - at(startOf(period, today)).getTime();
    const samePoint = iso(new Date(at(startOf(period, earlierEnd)).getTime() + days));
    if (samePoint < earlierEnd) until = samePoint;
  }
  const before = totals(inPeriod(entries, period, until)).spent;
  const difference = totals(inPeriod(entries, period, anchor)).spent - before;
  const word = period.toLowerCase();
  const than = back === 0 ? `by this point last ${word}` : `the ${word} before`;
  if (before === 0) return `No spending ${back === 0 ? than : `in ${than}`} to compare with.`;
  if (difference === 0) return `You spent the same as ${than}.`;
  return `You spent ${rupees(Math.abs(difference))} ${difference > 0 ? "more" : "less"} than ${than}.`;
}

export function hasEarlier(entries: Entry[], period: Period, anchor: string) {
  return period !== "Lifetime" && entries.some((e) => e.date < startOf(period, anchor));
}

// Short amounts for the tops of graph bars, such as ₹1.2K.
export function shortRupees(paise: number) {
  return (paise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR", notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 });
}

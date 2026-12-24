// Reads Bank of Baroda payment and money-received messages. Only what is matched here is ever kept.
export type Payment = {
  type: "EXPENSE" | "INCOME";
  paise: number;
  payee: string | null; // UPI ID; received messages do not say who paid
  name: string;
  ref: string;
  balance: number; // paise available afterwards
  date: string; // YYYY-MM-DD
  time: string; // HH:MM:SS, India time
};

const amount = String.raw`([\d,]+(?:\.\d{1,2})?)`;
const debit = new RegExp(
  String.raw`Rs\.?\s*${amount}\s+Dr\.?\s+from\s+A/C\s+[X*]*\d{2,6}\s+and\s+Cr\.?\s+to\s+(\S+?)\.?\s+Ref:\s*([A-Za-z0-9]+)\.?\s+AvlBal:\s*Rs\.?\s*${amount}\s*\((\d{4})[:\-](\d{2})[:\-](\d{2})\s+(\d{2}:\d{2}:\d{2})\)`,
  "gi",
);

const credit = new RegExp(
  String.raw`account\s+is\s+credited\s+with\s+INR\s*${amount}\s+on\s+(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2}):(\d{2})\s*([AP]M)\s+by\s+UPI\s+Ref\s+No\s+([A-Za-z0-9]+);?\s*AvlBal:\s*Rs\.?\s*${amount}`,
  "gi",
);

// 12 AM is 00 hours and 12 PM is 12.
const clock = (hour: string, minute: string, second: string, half: string) =>
  `${String((Number(hour) % 12) + (half.toUpperCase() === "PM" ? 12 : 0)).padStart(2, "0")}:${minute}:${second}`;

const paise = (text: string) => Math.round(Number(text.replace(/,/g, "")) * 100);

const shops: [RegExp, string][] = [
  [/redbus/, "RedBus"], [/blinkit|grofers/, "Blinkit"], [/zomato/, "Zomato"], [/swiggy/, "Swiggy"],
  [/uber/, "Uber"], [/amazon/, "Amazon"], [/zepto/, "Zepto"], [/flipkart/, "Flipkart"],
];

// A readable first name for a UPI ID. You can rename it, and the app remembers.
export function payeeName(upi: string) {
  const id = upi.toLowerCase().split("@")[0];
  const known = shops.find(([pattern]) => pattern.test(id));
  if (known) return known[1];
  if (id.startsWith("bharatpe")) return "BharatPe shop";
  if (id.startsWith("paytm")) return "Paytm shop";
  if (/^\d+$/.test(id)) return `UPI ending ${id.slice(-4)}`;
  return id.replace(/[._\-]+/g, " ").replace(/\d{4,}/g, "").trim() || "UPI payment";
}

export function readMessages(text: string): Payment[] {
  const paid: Payment[] = [...text.matchAll(debit)].map((m) => ({
    type: "EXPENSE",
    paise: paise(m[1]),
    payee: m[2].toLowerCase(),
    name: payeeName(m[2]),
    ref: m[3],
    balance: paise(m[4]),
    date: `${m[5]}-${m[6]}-${m[7]}`,
    time: m[8],
  }));
  const received: Payment[] = [...text.matchAll(credit)].map((m) => ({
    type: "INCOME",
    paise: paise(m[1]),
    payee: null,
    name: "Money received",
    ref: m[7],
    balance: paise(m[8]),
    date: m[2],
    time: clock(m[3], m[4], m[5], m[6]),
  }));
  return [...paid, ...received];
}

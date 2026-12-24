// Reads Bank of Baroda debit messages. Only what is matched here is ever kept.
export type Payment = {
  paise: number;
  payee: string; // UPI ID
  name: string;
  ref: string;
  balance: number; // paise left after this payment
  date: string; // YYYY-MM-DD
  time: string; // HH:MM:SS, India time
};

const amount = String.raw`([\d,]+(?:\.\d{1,2})?)`;
const debit = new RegExp(
  String.raw`Rs\.?\s*${amount}\s+Dr\.?\s+from\s+A/C\s+[X*]*\d{2,6}\s+and\s+Cr\.?\s+to\s+(\S+?)\.?\s+Ref:\s*([A-Za-z0-9]+)\.?\s+AvlBal:\s*Rs\.?\s*${amount}\s*\((\d{4})[:\-](\d{2})[:\-](\d{2})\s+(\d{2}:\d{2}:\d{2})\)`,
  "gi",
);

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
  return [...text.matchAll(debit)].map((m) => ({
    paise: paise(m[1]),
    payee: m[2].toLowerCase(),
    name: payeeName(m[2]),
    ref: m[3],
    balance: paise(m[4]),
    date: `${m[5]}-${m[6]}-${m[7]}`,
    time: m[8],
  }));
}

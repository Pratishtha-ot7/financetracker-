import Link from "next/link";
import { rupees, type Entry } from "@/lib/spending";

export default function Entries({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) return <p>Nothing written here yet.</p>;
  return (
    <table>
      <thead>
        <tr><th>Date</th><th>Name</th><th className="money">Amount</th></tr>
      </thead>
      <tbody>
        {entries.map((e) => (
          <tr key={e.id}>
            <td>{new Date(`${e.date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}</td>
            <td>
              <Link href={`/add?id=${e.id}`}>{e.name}</Link>
              <small>{e.type === "EXPENSE" ? e.category : e.type === "INCOME" ? "Income" : "Transfer"}</small>
            </td>
            <td className="money">{e.type === "INCOME" ? "+" : ""}{rupees(e.paise)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

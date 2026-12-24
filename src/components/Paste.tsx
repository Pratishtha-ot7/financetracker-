"use client";

import Link from "next/link";
import { useState } from "react";
import { addFromSms } from "@/app/actions";
import { readMessages } from "@/lib/sms";
import { rupees } from "@/lib/spending";

export default function Paste() {
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const found = readMessages(text);

  async function add() {
    setBusy(true);
    try {
      const { added, skipped } = await addFromSms(text);
      setText("");
      setMessage(`Added ${added}.${skipped ? ` Skipped ${skipped} that you already had or that could not be saved.` : ""}`);
    } catch {
      setMessage("Could not save. Check that the app is running and try again.");
    }
    setBusy(false);
  }

  return (
    <>
      <label className="paste">
        Bank of Baroda payment messages
        <textarea rows={7} value={text} onChange={(e) => { setText(e.target.value); setMessage(""); }} />
      </label>
      {text && found.length === 0 && <p>No payment found. Paste the whole message. Money received is not read yet.</p>}
      {found.length > 0 && (
        <>
          <table>
            <thead><tr><th>Date</th><th>Paid to</th><th className="money">Amount</th></tr></thead>
            <tbody>
              {found.map((p, i) => (
                <tr key={i}><td>{p.date.split("-").reverse().join("/")}</td><td>{p.name}<small>Balance after: {rupees(p.balance)}</small></td><td className="money">{rupees(p.paise)}</td></tr>
              ))}
            </tbody>
          </table>
          <p><button type="button" className="primary" disabled={busy} onClick={add}>Add {found.length} {found.length === 1 ? "entry" : "entries"}</button></p>
        </>
      )}
      <p role="status">{message} {message.startsWith("Added") && <Link href="/transactions">See transactions</Link>}</p>
    </>
  );
}

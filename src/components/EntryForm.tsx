"use client";

import { useState } from "react";
import { deleteEntry, saveEntry } from "@/app/actions";
import type { Entry, Kind } from "@/lib/spending";

export default function EntryForm({ entry, categories, today }: {
  entry?: Entry;
  categories: { id: string; name: string }[];
  today: string;
}) {
  const [type, setType] = useState<Kind>(entry?.type ?? "EXPENSE");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const current = categories.find((c) => c.name === entry?.category)?.id ?? "";

  async function run(work: () => Promise<string | void>) {
    setBusy(true);
    setMessage("");
    try {
      const problem = await work();
      if (!problem) return window.location.assign("/transactions");
      setMessage(problem);
    } catch {
      setMessage("Could not save. Check that the app is running and try again.");
    }
    setBusy(false);
  }

  return (
    <form className="form" method="post" onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); run(() => saveEntry(data)); }}>
      <input type="hidden" name="id" value={entry?.id ?? ""} />
      <label>
        Kind
        <select name="type" value={type} onChange={(e) => setType(e.target.value as Kind)}>
          <option value="EXPENSE">Spending</option>
          <option value="INCOME">Income</option>
          <option value="TRANSFER">Transfer between my accounts</option>
        </select>
      </label>
      <label>
        Amount in rupees
        <input name="amount" inputMode="decimal" defaultValue={entry ? entry.paise / 100 : ""} required />
      </label>
      <label>
        {type === "INCOME" ? "Received from" : "Paid to"}
        <input name="name" defaultValue={entry?.name} maxLength={80} required />
      </label>
      <label>
        Date
        <input name="date" type="date" defaultValue={entry?.date ?? today} max={today} required />
      </label>
      {type === "EXPENSE" && (
        <label>
          Category
          <select name="category" defaultValue={current}>
            <option value="">Choose for me</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      )}
      <button className="primary" disabled={busy}>Save entry</button>
      {entry && (
        <button type="button" className="secondary" disabled={busy} onClick={() => { if (window.confirm("Delete this entry?")) run(() => deleteEntry(entry.id)); }}>
          Delete entry
        </button>
      )}
      <p role="status">{message}</p>
    </form>
  );
}

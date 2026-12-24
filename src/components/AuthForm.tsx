"use client";

import { useState } from "react";

export type Field = { name: string; label: string; type: string; autoComplete: string; minLength?: number };

// One form for every login step: fields, a button, and a message.
export default function AuthForm({ fields, action, onSubmit }: {
  fields: Field[];
  action: string;
  onSubmit: (values: Record<string, string>) => Promise<string | void>;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true);
    setMessage("");
    try {
      setMessage((await onSubmit(values)) ?? "");
    } catch {
      setMessage("Could not reach the app. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <form className="form" method="post" onSubmit={submit}>
      {fields.map((f) => (
        <label key={f.name}>
          {f.label}
          <input name={f.name} type={f.type} autoComplete={f.autoComplete} minLength={f.minLength} required />
        </label>
      ))}
      <button className="primary" disabled={busy}>{action}</button>
      <p role="status">{message}</p>
    </form>
  );
}

"use client";

import { useState } from "react";

// Sends a form to the server and shows what came back.
export default function ActionForm({ action, button, children }: {
  action: (data: FormData) => Promise<string | void>;
  button: string;
  children: React.ReactNode;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    try {
      const reply = await action(new FormData(form));
      setMessage(reply ?? "");
      if (!reply) form.reset();
    } catch {
      setMessage("Could not save. Check that the app is running and try again.");
    }
    setBusy(false);
  }

  return (
    <form className="form" method="post" onSubmit={submit}>
      {children}
      <button className="primary" disabled={busy}>{button}</button>
      <p role="status">{message}</p>
    </form>
  );
}

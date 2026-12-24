"use client";

import { dismissWarning } from "@/app/actions";

export default function Warnings({ warnings }: { warnings: { id: string; level: number; text: string }[] }) {
  return warnings.map((w) => (
    <p className="warning" role="alert" key={w.id}>
      <span><strong>{w.level === 100 ? "Limit" : "Close to limit"}.</strong> {w.text}</span>
      <button type="button" className="link" onClick={() => dismissWarning(w.id, w.level)}>Dismiss</button>
    </p>
  ));
}

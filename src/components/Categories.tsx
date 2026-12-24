"use client";

import { useState } from "react";
import { addCategory } from "@/app/actions";

export default function Categories({ names }: { names: string[] }) {
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const problem = await addCategory(new FormData(form));
    setMessage(problem ?? "Category added.");
    if (!problem) form.reset();
  }

  return (
    <>
      <p>{names.join(", ")}</p>
      <form className="form" method="post" onSubmit={submit}>
        <label>New category<input name="name" maxLength={30} required /></label>
        <label><input name="optional" type="checkbox" /> I could skip this kind of spending</label>
        <button className="primary">Add category</button>
        <p role="status">{message}</p>
      </form>
    </>
  );
}

"use client";

import ActionForm from "./ActionForm";
import { addCategory, saveCategory } from "@/app/actions";

export default function Categories({ categories }: { categories: { id: string; name: string; optional: boolean; limit: number | null }[] }) {
  return (
    <>
      <p>Set a monthly limit to be warned at 80% and 100%. Tick “optional” for spending you could skip.</p>
      {categories.map((c) => (
        <details key={c.id}>
          <summary>
            {c.name}
            {c.limit ? `, limit ₹${(c.limit / 100).toLocaleString("en-IN")}` : ""}
            {c.optional ? ", optional" : ""}
          </summary>
          <ActionForm action={saveCategory} button={`Save ${c.name}`}>
            <input type="hidden" name="id" value={c.id} />
            <label>Monthly limit in rupees<input name="limit" inputMode="decimal" defaultValue={c.limit ? c.limit / 100 : ""} /></label>
            <label><input name="optional" type="checkbox" defaultChecked={c.optional} /> Optional</label>
          </ActionForm>
        </details>
      ))}
      <h2>New category</h2>
      <ActionForm action={addCategory} button="Add category">
        <label>Name<input name="name" maxLength={30} required /></label>
        <label><input name="optional" type="checkbox" /> Optional</label>
      </ActionForm>
    </>
  );
}

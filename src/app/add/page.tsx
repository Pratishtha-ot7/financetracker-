import Private from "@/components/Private";
import EntryForm from "@/components/EntryForm";
import { loadBook } from "@/lib/data";

async function Form({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const { entries, categories, today } = await loadBook();
  const entry = entries.find((e) => e.id === id); // only your own entries are loaded
  if (id && !entry) return <p>That entry was not found.</p>;
  return (
    <>
      <h1>{entry ? "Edit entry" : "Add entry"}</h1>
      <EntryForm key={entry?.id ?? "new"} entry={entry} today={today} categories={categories.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  return (
    <Private>
      <Form searchParams={searchParams} />
    </Private>
  );
}

import Private from "@/components/Private";
import Spending from "@/components/Spending";
import { loadBook } from "@/lib/data";

async function Book() {
  const { entries, categories, today } = await loadBook();
  return <Spending entries={entries} categories={categories.map((c) => c.name)} today={today} />;
}

export default function Page() {
  return (
    <Private>
      <Book />
    </Private>
  );
}

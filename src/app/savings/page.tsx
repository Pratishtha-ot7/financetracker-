import Private from "@/components/Private";
import Savings from "@/components/Savings";
import { loadBook, loadPlans } from "@/lib/data";

async function Book() {
  const [{ entries, categories, today }, { goals }] = await Promise.all([loadBook(), loadPlans()]);
  return <Savings goals={goals} entries={entries} today={today} optional={categories.filter((c) => c.isOptional).map((c) => c.name)} />;
}

export default function Page() {
  return (
    <Private>
      <Book />
    </Private>
  );
}

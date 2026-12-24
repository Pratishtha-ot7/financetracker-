import Private from "@/components/Private";
import Summary from "@/components/Summary";
import Warnings from "@/components/Warnings";
import { budgetWarnings } from "@/lib/savings";
import { loadBook, loadPlans } from "@/lib/data";

async function Book() {
  const [{ entries, categories, today }, { budgets }] = await Promise.all([loadBook(), loadPlans()]);
  return (
    <>
      <Warnings warnings={budgetWarnings(budgets, entries, today)} />
      <Summary entries={entries} categories={categories.map((c) => c.name)} today={today} />
    </>
  );
}

export default function Page() {
  return (
    <Private>
      <Book />
    </Private>
  );
}

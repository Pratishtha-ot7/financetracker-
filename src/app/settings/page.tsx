import Private from "@/components/Private";
import Security from "@/components/Security";
import Categories from "@/components/Categories";
import { loadBook, loadPlans } from "@/lib/data";

async function Mine() {
  const [{ categories }, { budgets }] = await Promise.all([loadBook(), loadPlans()]);
  return (
    <Categories
      categories={categories.map((c) => ({ id: c.id, name: c.name, optional: c.isOptional, limit: budgets.find((b) => b.category === c.name)?.limit ?? null }))}
    />
  );
}

export default function Page() {
  return (
    <Private>
      <h1>Settings</h1>
      <Security />
      <h2>Categories and monthly limits</h2>
      <Mine />
      <h2>Bank messages</h2>
      <p>Reading bank SMS alerts is not ready yet. You will be asked before anything is read.</p>
    </Private>
  );
}

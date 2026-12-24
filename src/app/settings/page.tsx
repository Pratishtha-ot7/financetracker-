import Private from "@/components/Private";
import Security from "@/components/Security";
import Categories from "@/components/Categories";
import { loadBook } from "@/lib/data";

async function Mine() {
  const { categories } = await loadBook();
  return <Categories names={categories.map((c) => c.name)} />;
}

export default function Page() {
  return (
    <Private>
      <h1>Settings</h1>
      <Security />
      <h2>Categories</h2>
      <Mine />
      <h2>Monthly limits</h2>
      <p>Choose the most you want to spend in each category. This is not ready yet.</p>
      <h2>Bank messages</h2>
      <p>Reading bank SMS alerts is not ready yet. You will be asked before anything is read.</p>
    </Private>
  );
}

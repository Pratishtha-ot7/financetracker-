import Private from "@/components/Private";
import { rupees } from "@/lib/spending";
import Summary from "@/components/Summary";
import Warnings from "@/components/Warnings";
import { budgetWarnings } from "@/lib/savings";
import { loadBook, loadPlans } from "@/lib/data";

async function Book() {
  const [{ entries, categories, balance, today }, { budgets }] = await Promise.all([loadBook(), loadPlans()]);
  return (
    <>
      <Warnings warnings={budgetWarnings(budgets, entries, today)} />
      {balance && (
        <p className="available">
          Available balance <strong>{rupees(balance.paise)}</strong>
          <small>from your bank SMS of {new Date(balance.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}</small>
        </p>
      )}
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

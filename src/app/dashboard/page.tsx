import Screen from "@/components/Screen";

export default function Page() {
  return <Screen title="Dashboard" cards={[["Savings", "Your savings will appear here."], ["Spending", "Add a transaction to see your spending."], ["Weekly and monthly graphs", "Graphs arrive in Phase 4."]]} />;
}

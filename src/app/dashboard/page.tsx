import Ledger from "@/components/Ledger";
import Summary from "@/components/Summary";

export default function Page() {
  return (
    <main>
      <Summary />
      <h2>Latest entries</h2>
      <Ledger columns={["Date", "Paid to", "Amount"]} />
    </main>
  );
}

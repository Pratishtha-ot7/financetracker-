import Private from "@/components/Private";
import Ledger from "@/components/Ledger";
import Summary from "@/components/Summary";

export default function Page() {
  return (
    <Private>
      <Summary />
      <h2>Latest entries</h2>
      <Ledger columns={["Date", "Paid to", "Amount"]} />
    </Private>
  );
}

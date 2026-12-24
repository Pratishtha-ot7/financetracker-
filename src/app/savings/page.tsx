import Private from "@/components/Private";
import Ledger from "@/components/Ledger";

export default function Page() {
  return (
    <Private>
      <h1>Savings</h1>
      <p>Your goals will be listed here, with how close you are to each one.</p>
      <h2>Goals</h2>
      <Ledger columns={["Saving for", "By when", "Target"]} rows={3} />
      <h2>If you had not spent</h2>
      <p>Once you have a goal and some spending, you will see how much closer you could have been.</p>
    </Private>
  );
}

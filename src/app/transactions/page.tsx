import Private from "@/components/Private";
import Spending from "@/components/Spending";

export default function Page() {
  return (
    <Private>
      <Spending />
    </Private>
  );
}

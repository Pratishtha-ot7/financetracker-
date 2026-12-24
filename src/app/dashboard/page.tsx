import Private from "@/components/Private";
import Summary from "@/components/Summary";
import { loadBook } from "@/lib/data";

async function Book() {
  const { entries, today } = await loadBook();
  return <Summary entries={entries} today={today} />;
}

export default function Page() {
  return (
    <Private>
      <Book />
    </Private>
  );
}

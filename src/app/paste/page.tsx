import Private from "@/components/Private";
import Paste from "@/components/Paste";

export default function Page() {
  return (
    <Private>
      <h1>Paste bank SMS</h1>
      <p>Check what was read before adding it. The message itself is not saved. Never paste an OTP.</p>
      <Paste />
    </Private>
  );
}

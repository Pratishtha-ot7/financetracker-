import { connection } from "next/server";
import { googleEnabled } from "@/lib/auth";
import GoogleButton from "./GoogleButton";

// Shows the button only once the Google keys are in .env.
export default async function Google() {
  await connection();
  if (!googleEnabled) return null;
  return (
    <>
      <GoogleButton />
      <p>By continuing with Google you confirm that you are 18 or older.</p>
    </>
  );
}

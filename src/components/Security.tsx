import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";
import TwoStep from "./TwoStep";

export default async function Security() {
  const user = await requireUser();
  const accounts = await auth.api.listUserAccounts({ headers: await headers() });
  const hasPassword = accounts.some((a) => a.providerId === "credential");

  return (
    <>
      <p>Signed in as {user.email}</p>
      <h2>Two-step verification</h2>
      {hasPassword ? (
        <TwoStep enabled={Boolean(user.twoFactorEnabled)} />
      ) : (
        <p>You sign in with Google, so turn on 2-Step Verification in your Google account.</p>
      )}
    </>
  );
}

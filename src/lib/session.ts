import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

// Call this before reading anyone's data. It returns the signed-in user or goes to Log in.
export async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  return session.user;
}

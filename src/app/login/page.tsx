import Link from "next/link";
import { Suspense } from "react";
import Google from "@/components/Google";
import Login from "@/components/Login";

export default function Page() {
  return (
    <main>
      <h1>Log in</h1>
      <Login />
      <Suspense><Google /></Suspense>
      <p><Link href="/signup">Create an account</Link></p>
      <p><Link href="/forgot-password">Forgot your password?</Link></p>
    </main>
  );
}

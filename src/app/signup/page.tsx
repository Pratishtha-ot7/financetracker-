import Link from "next/link";
import { Suspense } from "react";
import Google from "@/components/Google";
import Signup from "@/components/Signup";

export default function Page() {
  return (
    <main>
      <h1>Create your account</h1>
      <Signup />
      <Suspense><Google /></Suspense>
      <p><Link href="/login">I already have an account</Link></p>
    </main>
  );
}

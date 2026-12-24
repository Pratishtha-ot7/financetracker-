import { Suspense } from "react";
import Reset from "@/components/Reset";

export default function Page() {
  return (
    <main>
      <h1>Choose a new password</h1>
      <Suspense><Reset /></Suspense>
    </main>
  );
}

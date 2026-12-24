import { Suspense } from "react";
import { requireUser } from "@/lib/session";

async function Gate({ children }: { children: React.ReactNode }) {
  await requireUser();
  return children;
}

export default function Private({ children }: { children: React.ReactNode }) {
  return (
    <main>
      <Suspense fallback={<p>Opening your book…</p>}>
        <Gate>{children}</Gate>
      </Suspense>
    </main>
  );
}

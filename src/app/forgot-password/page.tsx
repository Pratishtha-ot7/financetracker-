"use client";

import AuthForm from "@/components/AuthForm";
import { authClient } from "@/lib/auth-client";

export default function Page() {
  return (
    <main>
      <h1>Forgot your password?</h1>
      <AuthForm
        action="Send reset link"
        fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
        onSubmit={async ({ email }) => {
          const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
          return error ? error.message : "If that email has an account, a reset link is on its way.";
        }}
      />
    </main>
  );
}

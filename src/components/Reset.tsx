"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import AuthForm from "./AuthForm";
import { authClient } from "@/lib/auth-client";

export default function Reset() {
  const token = useSearchParams().get("token");
  const [done, setDone] = useState(false);

  if (done) return <p>Password changed. <Link href="/login">Log in</Link></p>;
  if (!token) return <p>This link does not work. <Link href="/forgot-password">Ask for a new one</Link>.</p>;
  return (
    <AuthForm
      action="Save new password"
      fields={[{ name: "password", label: "New password (at least 10 characters)", type: "password", autoComplete: "new-password", minLength: 10 }]}
      onSubmit={async ({ password }) => {
        const { error } = await authClient.resetPassword({ newPassword: password, token });
        if (error) return error.message;
        setDone(true);
      }}
    />
  );
}

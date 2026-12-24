"use client";

import AuthForm from "./AuthForm";
import { authClient } from "@/lib/auth-client";

export default function Signup() {
  return (
    <AuthForm
      action="Create account"
      fields={[
        { name: "name", label: "Your name", type: "text", autoComplete: "name" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password (at least 10 characters)", type: "password", autoComplete: "new-password", minLength: 10 },
        { name: "adult", label: "I am 18 or older", type: "checkbox", autoComplete: "off" },
      ]}
      onSubmit={async ({ name, email, password }) => {
        const { error } = await authClient.signUp.email({ name, email, password, callbackURL: "/dashboard" });
        if (error) return error.message;
        return "Check your email for a link to confirm your account.";
      }}
    />
  );
}

"use client";

import { useRouter } from "next/navigation";
import AuthForm from "./AuthForm";
import { authClient } from "@/lib/auth-client";

export default function Login() {
  const router = useRouter();
  return (
    <AuthForm
      action="Log in"
      fields={[
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]}
      onSubmit={async ({ email, password }) => {
        const { data, error } = await authClient.signIn.email({ email, password, callbackURL: "/dashboard" });
        if (error?.status === 403) return "Confirm your email first. We have sent you a new link.";
        if (error?.status === 429) return "Too many tries. Wait a minute, then try again.";
        if (error) return error.message;
        if (data && "twoFactorRedirect" in data) router.push("/two-factor");
        else window.location.assign("/dashboard");
      }}
    />
  );
}

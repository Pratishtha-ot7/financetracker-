"use client";

import { authClient } from "@/lib/auth-client";

export default function GoogleButton() {
  return (
    <button type="button" className="secondary" onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard", errorCallbackURL: "/login" })}>
      Continue with Google
    </button>
  );
}

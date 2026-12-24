"use client";

import { useState } from "react";
import AuthForm from "@/components/AuthForm";
import { authClient } from "@/lib/auth-client";

export default function Page() {
  const [backup, setBackup] = useState(false);
  return (
    <main>
      <h1>Second step</h1>
      <p>{backup ? "Type one of your backup codes. Each works once." : "Type the 6-digit code from your authenticator app."}</p>
      <AuthForm
        key={String(backup)}
        action="Continue"
        fields={[{ name: "code", label: backup ? "Backup code" : "Code", type: "text", autoComplete: "one-time-code" }]}
        onSubmit={async ({ code }) => {
          const { error } = backup
            ? await authClient.twoFactor.verifyBackupCode({ code: code.trim() })
            : await authClient.twoFactor.verifyTotp({ code: code.trim() });
          if (error) return error.message;
          window.location.assign("/dashboard");
        }}
      />
      <button type="button" className="link" onClick={() => setBackup(!backup)}>
        {backup ? "Use my authenticator app" : "Use a backup code"}
      </button>
    </main>
  );
}

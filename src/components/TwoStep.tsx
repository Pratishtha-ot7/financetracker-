"use client";

import Image from "next/image";
import { useState } from "react";
import QRCode from "qrcode";
import AuthForm from "./AuthForm";
import { authClient } from "@/lib/auth-client";

const password = { name: "password", label: "Your password", type: "password", autoComplete: "current-password" };

export default function TwoStep({ enabled }: { enabled: boolean }) {
  const [setup, setSetup] = useState<{ qr: string; key: string; codes: string[] }>();

  if (enabled) {
    return (
      <>
        <p>Two-step verification is on.</p>
        <AuthForm
          action="Turn it off"
          fields={[password]}
          onSubmit={async (v) => {
            const { error } = await authClient.twoFactor.disable({ password: v.password });
            if (error) return error.message;
            window.location.reload();
          }}
        />
      </>
    );
  }

  if (!setup) {
    return (
      <>
        <p>Ask for a code from your phone as well as your password.</p>
        <AuthForm
          action="Set it up"
          fields={[password]}
          onSubmit={async (v) => {
            const { data, error } = await authClient.twoFactor.enable({ password: v.password });
            if (error) return error.message;
            if (!data || !("totpURI" in data)) return "Could not start the setup. Try again.";
            setSetup({
              qr: await QRCode.toDataURL(data.totpURI),
              key: new URL(data.totpURI).searchParams.get("secret") ?? "",
              codes: data.backupCodes ?? [],
            });
          }}
        />
      </>
    );
  }

  return (
    <>
      <p>1. Scan this with an authenticator app, such as Google Authenticator.</p>
      <Image src={setup.qr} alt="QR code for your authenticator app" width={200} height={200} unoptimized />
      <p>Or type this key into the app: <code>{setup.key}</code></p>
      <p>2. Save these backup codes somewhere safe. They are shown only now.</p>
      <ul className="codes">{setup.codes.map((c) => <li key={c}><code>{c}</code></li>)}</ul>
      <p>3. Type the 6-digit code from the app to finish.</p>
      <AuthForm
        action="Turn on two-step verification"
        fields={[{ name: "code", label: "Code", type: "text", autoComplete: "one-time-code" }]}
        onSubmit={async (v) => {
          const { error } = await authClient.twoFactor.verifyTotp({ code: v.code.trim() });
          if (error) return error.message;
          window.location.reload();
        }}
      />
    </>
  );
}

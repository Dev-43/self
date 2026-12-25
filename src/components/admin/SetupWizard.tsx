"use client";

import { startRegistration } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface SetupWizardProps {
  token: string;
  username: string;
  hasPasskey: boolean;
}

type WizardStep = "passkey" | "totp" | "backup";

export function SetupWizard({
  token,
  username,
  hasPasskey,
}: SetupWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<WizardStep>("passkey");
  const [deviceLabel, setDeviceLabel] = useState("Laptop");
  const [totpQr, setTotpQr] = useState<string | null>(null);
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegisterPasskey() {
    setBusy(true);
    setError(null);
    try {
      const optRes = await fetch("/admin/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "passkey-options", token }),
      });
      const optJson = (await optRes.json()) as {
        ok: boolean;
        options?: Parameters<typeof startRegistration>[0]["optionsJSON"];
        error?: string;
      };

      if (!optRes.ok || !optJson.ok || !optJson.options) {
        setError(optJson.error ?? "Failed to initialize passkey registration.");
        return;
      }

      const regResponse = await startRegistration({
        optionsJSON: optJson.options,
      });

      const verRes = await fetch("/admin/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "passkey-verify",
          token,
          label: deviceLabel,
          response: regResponse,
        }),
      });
      const verJson = (await verRes.json()) as {
        ok: boolean;
        totp?: { qrDataUrl: string; secret: string };
        error?: string;
      };

      if (!verRes.ok || !verJson.ok || !verJson.totp) {
        setError(verJson.error ?? "Passkey verification failed.");
        return;
      }

      setTotpQr(verJson.totp.qrDataUrl);
      setTotpSecret(verJson.totp.secret);
      setStep("totp");
    } catch {
      setError("Passkey ceremony cancelled or unsupported in this browser.");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmTotp(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/admin/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "totp-confirm",
          token,
          code: totpCode,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        backupCodes?: string[];
        error?: string;
      };

      if (!res.ok || !json.ok || !json.backupCodes) {
        setError(json.error ?? "Invalid 6-digit authenticator code.");
        return;
      }

      setBackupCodes(json.backupCodes);
      setStep("backup");
    } catch {
      setError("Network error while confirming TOTP.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-hud bg-surface p-6 sm:p-8">
      <div className="border-b border-hud pb-4">
        <p className="font-mono text-xs text-muted">
          One-Time Enrolment · Owner: {username}
        </p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-primary">
          Admin Security Setup
        </h1>
      </div>

      {error ? (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-4 rounded-xl border border-status-error/50 bg-elevated px-4 py-3 font-mono text-xs text-status-error"
        >
          {error}
        </div>
      ) : null}

      {step === "passkey" ? (
        <div className="mt-6 space-y-4">
          <p className="text-sm leading-relaxed text-muted">
            Step 1 of 3: Register your primary hardware/device passkey
            (Windows Hello, Touch ID, or phone passkey).{hasPasskey ? " A passkey is already staged; registering again adds another device and refreshes the TOTP secret." : ""}
          </p>

          <div>
            <label
              htmlFor="setup-device-label"
              className="block font-mono text-xs text-muted"
            >
              Device label
            </label>
            <input
              id="setup-device-label"
              type="text"
              value={deviceLabel}
              onChange={(e) => setDeviceLabel(e.target.value)}
              maxLength={48}
              className="mt-1.5 min-h-10 w-full max-w-xs rounded-xl border border-hud bg-canvas px-3.5 py-2 text-sm text-primary"
            />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleRegisterPasskey}
            className="inline-flex min-h-11 items-center rounded-xl bg-accent-gold px-5 py-2.5 text-sm font-medium text-accent-gold-fg disabled:opacity-60"
          >
            {busy ? "Waiting for passkey..." : "Register passkey"}
          </button>
        </div>
      ) : null}

      {step === "totp" ? (
        <form onSubmit={handleConfirmTotp} className="mt-6 space-y-5">
          <p className="text-sm leading-relaxed text-muted">
            Step 2 of 3: Scan this QR code in your authenticator app, then enter
            a 6-digit code to verify and seal setup.
          </p>

          {totpQr ? (
            <div className="inline-block rounded-xl border border-hud bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={totpQr}
                alt="TOTP Authenticator QR Code"
                width={200}
                height={200}
              />
            </div>
          ) : null}

          {totpSecret ? (
            <div>
              <p className="font-mono text-xs text-muted">
                Manual setup key (Base32):
              </p>
              <code className="mt-1 inline-block rounded-lg border border-hud bg-elevated px-3 py-1.5 font-mono text-xs text-primary select-all">
                {totpSecret}
              </code>
            </div>
          ) : null}

          <div>
            <label
              htmlFor="setup-totp-code"
              className="block font-mono text-xs text-muted"
            >
              6-digit authenticator code
            </label>
            <input
              id="setup-totp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              required
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
              placeholder="123456"
              className="mt-1.5 min-h-10 w-44 rounded-xl border border-hud bg-canvas px-3.5 py-2 font-mono text-sm tracking-widest text-primary tabular-nums"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-11 items-center rounded-xl bg-accent-gold px-5 py-2.5 text-sm font-medium text-accent-gold-fg disabled:opacity-60"
          >
            {busy ? "Verifying..." : "Confirm TOTP & generate backup codes"}
          </button>
        </form>
      ) : null}

      {step === "backup" ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-xl border border-accent-gold/50 bg-elevated p-4">
            <p className="font-mono text-xs font-medium text-accent-gold">
              Step 3 of 3 — Save these 8 single-use backup codes now
            </p>
            <p className="mt-1 text-xs text-muted">
              Setup is now permanently sealed (this setup URL will return 404).
              These codes are shown once and stored only as SHA-256 hashes.
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {backupCodes.map((code) => (
              <li
                key={code}
                className="rounded-lg border border-hud bg-canvas px-3 py-2 text-center font-mono text-sm text-primary select-all tabular-nums"
              >
                {code}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => router.push("/admin")}
            className="inline-flex min-h-11 items-center rounded-xl bg-accent-gold px-5 py-2.5 text-sm font-medium text-accent-gold-fg"
          >
            I saved my backup codes — Open /admin
          </button>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { startAuthentication } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";

type FallbackMode = "totp" | "backup";

export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<FallbackMode>("totp");
  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePasskeySignIn() {
    setBusy(true);
    setError(null);
    try {
      const optRes = await fetch("/admin/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method: "passkey-options" }),
      });
      const optJson = (await optRes.json()) as {
        ok: boolean;
        options?: Parameters<typeof startAuthentication>[0]["optionsJSON"];
        error?: string;
      };

      if (!optRes.ok || !optJson.ok || !optJson.options) {
        setError(optJson.error ?? "Authentication failed.");
        return;
      }

      const authResponse = await startAuthentication({
        optionsJSON: optJson.options,
      });

      const verRes = await fetch("/admin/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: "passkey-verify",
          response: authResponse,
        }),
      });
      const verJson = (await verRes.json()) as {
        ok: boolean;
        error?: string;
      };

      if (!verRes.ok || !verJson.ok) {
        setError(verJson.error ?? "Authentication failed.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCodeSignIn(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/admin/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: mode,
          username,
          code,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };

      if (!res.ok || !json.ok) {
        setError(json.error ?? "Authentication failed.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-hud bg-surface p-6 sm:p-8">
      <h1 className="font-heading text-2xl font-semibold text-primary">
        Admin Sign In
      </h1>
      <p className="mt-1 text-sm text-muted">
        Authenticate with your registered passkey, TOTP authenticator, or a
        single-use backup code.
      </p>

      {error ? (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-4 rounded-xl border border-status-error/50 bg-elevated px-4 py-3 font-mono text-xs text-status-error"
        >
          {error}
        </div>
      ) : null}

      <div className="mt-6">
        <button
          type="button"
          disabled={busy}
          onClick={handlePasskeySignIn}
          className="flex min-h-11 w-full items-center justify-center rounded-xl bg-accent-gold px-5 py-2.5 text-sm font-medium text-accent-gold-fg disabled:opacity-60"
        >
          {busy ? "Verifying..." : "Sign in with Passkey"}
        </button>
      </div>

      <div className="my-6 flex items-center gap-3">
        <span aria-hidden="true" className="h-px flex-1 bg-hud" />
        <span className="font-mono text-xs text-muted">or use code</span>
        <span aria-hidden="true" className="h-px flex-1 bg-hud" />
      </div>

      <div className="mb-4 flex gap-1 rounded-xl border border-hud bg-canvas p-1 font-mono text-xs">
        <button
          type="button"
          aria-pressed={mode === "totp"}
          onClick={() => {
            setMode("totp");
            setCode("");
          }}
          className={`min-h-9 flex-1 rounded-lg px-3 py-1.5 transition-colors ${
            mode === "totp"
              ? "bg-elevated text-primary"
              : "text-muted hover:text-primary"
          }`}
        >
          TOTP (6-digit)
        </button>
        <button
          type="button"
          aria-pressed={mode === "backup"}
          onClick={() => {
            setMode("backup");
            setCode("");
          }}
          className={`min-h-9 flex-1 rounded-lg px-3 py-1.5 transition-colors ${
            mode === "backup"
              ? "bg-elevated text-primary"
              : "text-muted hover:text-primary"
          }`}
        >
          Backup code
        </button>
      </div>

      <form onSubmit={handleCodeSignIn} className="space-y-4">
        <div>
          <label
            htmlFor="admin-login-username"
            className="block font-mono text-xs text-muted"
          >
            Username
          </label>
          <input
            id="admin-login-username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-1.5 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3.5 py-2 text-sm text-primary"
          />
        </div>

        <div>
          <label
            htmlFor="admin-login-code"
            className="block font-mono text-xs text-muted"
          >
            {mode === "totp" ? "Authenticator code" : "Backup code"}
          </label>
          <input
            id="admin-login-code"
            type="text"
            inputMode={mode === "totp" ? "numeric" : "text"}
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={mode === "totp" ? "123456" : "xxxx-xxxx"}
            className="mt-1.5 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3.5 py-2 font-mono text-sm text-primary tabular-nums"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="flex min-h-11 w-full items-center justify-center rounded-xl border border-hud bg-elevated px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:border-accent-blue disabled:opacity-60"
        >
          {busy
            ? "Signing in..."
            : mode === "totp"
              ? "Sign in with TOTP"
              : "Sign in with Backup Code"}
        </button>
      </form>
    </div>
  );
}

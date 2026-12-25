"use client";

import { startRegistration } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { StoredPasskeyCredential } from "@/lib/auth/webauthn";

interface SettingsUploadControlsProps {
  currentResumeUrl: string;
  passkeys: StoredPasskeyCredential[];
}

export function SettingsUploadControls({
  currentResumeUrl,
  passkeys,
}: SettingsUploadControlsProps) {
  const router = useRouter();
  const [resumeStatus, setResumeStatus] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string>(currentResumeUrl);
  const [deviceLabel, setDeviceLabel] = useState("Phone");
  const [passkeyStatus, setPasskeyStatus] = useState<string | null>(null);

  async function handleResumeUpload(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setResumeStatus("Only PDF files are accepted.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setResumeStatus("Resume PDF must be 5 MB or smaller.");
      return;
    }

    setResumeStatus("Uploading PDF to Vercel Blob...");
    const formData = new FormData();
    formData.set("kind", "resume");
    formData.set("file", file);

    try {
      const res = await fetch("/admin/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        setResumeStatus(json.error ?? "Resume upload failed.");
        return;
      }
      setUploadedUrl(json.url);
      setResumeStatus("Resume uploaded and saved to SiteSettings.");
      router.refresh();
    } catch {
      setResumeStatus("Network error while uploading PDF.");
    }
  }

  async function handleAddPasskey() {
    setPasskeyStatus("Starting passkey ceremony...");
    try {
      const optRes = await fetch("/admin/api/passkeys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register-options" }),
      });
      const optJson = (await optRes.json()) as {
        ok: boolean;
        options?: Parameters<typeof startRegistration>[0]["optionsJSON"];
        error?: string;
      };
      if (!optRes.ok || !optJson.ok || !optJson.options) {
        setPasskeyStatus(optJson.error ?? "Could not start passkey addition.");
        return;
      }

      const regResponse = await startRegistration({
        optionsJSON: optJson.options,
      });

      const verRes = await fetch("/admin/api/passkeys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register-verify",
          label: deviceLabel,
          response: regResponse,
        }),
      });
      const verJson = (await verRes.json()) as {
        ok: boolean;
        error?: string;
      };
      if (!verRes.ok || !verJson.ok) {
        setPasskeyStatus(verJson.error ?? "Passkey verification failed.");
        return;
      }

      setPasskeyStatus("Secondary passkey added.");
      router.refresh();
    } catch {
      setPasskeyStatus("Passkey registration cancelled.");
    }
  }

  async function handleRemovePasskey(credentialId: string) {
    setPasskeyStatus(null);
    const res = await fetch("/admin/api/passkeys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove", credentialId }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setPasskeyStatus(json.error ?? "Could not remove passkey.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Resume PDF Vercel Blob Upload */}
      <section className="rounded-2xl border border-hud bg-surface p-6">
        <h2 className="font-heading text-xl font-semibold text-primary">
          Resume PDF Upload (Vercel Blob)
        </h2>
        <p className="mt-1 text-xs text-muted">
          Server-verified `application/pdf`, `%PDF-` magic header, max 5 MB.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-10 cursor-pointer items-center rounded-xl bg-accent-gold px-4 py-2 font-mono text-xs font-medium text-accent-gold-fg">
            <span>Upload Resume PDF</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleResumeUpload}
              className="sr-only"
            />
          </label>
          <code className="truncate font-mono text-xs text-muted">
            Current: {uploadedUrl}
          </code>
        </div>

        {resumeStatus ? (
          <p className="mt-2 font-mono text-xs text-accent-blue">
            {resumeStatus}
          </p>
        ) : null}
      </section>

      {/* Multi-Passkey Devices Manager */}
      <section className="rounded-2xl border border-hud bg-surface p-6">
        <h2 className="font-heading text-xl font-semibold text-primary">
          Registered Passkeys ({passkeys.length})
        </h2>
        <p className="mt-1 text-xs text-muted">
          Register multiple passkeys (e.g. laptop + phone) for passwordless sign-in.
        </p>

        <ul className="mt-4 space-y-2">
          {passkeys.map((pk) => (
            <li
              key={pk.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hud bg-elevated/60 px-3.5 py-2.5 font-mono text-xs"
            >
              <div>
                <span className="font-medium text-primary">
                  {pk.label ?? "Passkey"}
                </span>
                <span className="ml-2 text-muted">
                  ({pk.id.slice(0, 12)}... · counter {pk.counter})
                </span>
              </div>
              {passkeys.length > 1 ? (
                <button
                  type="button"
                  onClick={() => handleRemovePasskey(pk.id)}
                  className="min-h-8 rounded border border-status-error/40 px-2.5 text-status-error"
                >
                  Remove
                </button>
              ) : null}
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={deviceLabel}
            onChange={(e) => setDeviceLabel(e.target.value)}
            aria-label="New passkey device label"
            placeholder="Device label (e.g. Phone)"
            className="min-h-10 rounded-xl border border-hud bg-canvas px-3 text-sm text-primary"
          />
          <button
            type="button"
            onClick={handleAddPasskey}
            className="min-h-10 rounded-xl border border-hud bg-elevated px-4 font-mono text-xs text-primary hover:border-accent-blue"
          >
            Add Passkey
          </button>
        </div>

        {passkeyStatus ? (
          <p className="mt-2 font-mono text-xs text-accent-blue">
            {passkeyStatus}
          </p>
        ) : null}
      </section>
    </div>
  );
}

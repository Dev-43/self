"use client";

import { useId, useState } from "react";

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; notice: string }
  | { status: "error"; error: string };

export function ContactTerminalForm() {
  const baseId = useId();
  const nameId = `${baseId}-name`;
  const emailId = `${baseId}-email`;
  const messageId = `${baseId}-message`;
  const honeypotId = `${baseId}-website`;
  const feedbackId = `${baseId}-feedback`;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<SubmitState>({ status: "idle" });

  const isSubmitting = state.status === "submitting";
  const hasError = state.status === "error";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setState({ status: "submitting" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          website,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !payload?.ok) {
        setState({
          status: "error",
          error:
            payload?.error ??
            "Could not transmit message right now. Use direct email beside this form.",
        });
        return;
      }

      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
      setState({
        status: "success",
        notice: "Message recorded. Devesh will reply directly by email.",
      });
      window.dispatchEvent(new CustomEvent("pf:contact-sent"));
    } catch {
      setState({
        status: "error",
        error:
          "Network error while sending message. Use direct email beside this form.",
      });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-describedby={
        state.status === "error" || state.status === "success"
          ? feedbackId
          : undefined
      }
      className="rounded-2xl border border-hud bg-surface p-5 sm:p-6"
    >
      {/* Hidden honeypot field — off-screen and excluded from keyboard/AT tab order */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={honeypotId}>Website</label>
        <input
          id={honeypotId}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor={nameId}
            className="block font-mono text-xs font-medium text-primary"
          >
            <span aria-hidden="true" className="text-accent-blue">
              &gt;{" "}
            </span>
            name
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            required
            maxLength={100}
            autoComplete="name"
            disabled={isSubmitting}
            aria-invalid={hasError || undefined}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mt-1.5 min-h-11 w-full rounded-xl border border-hud bg-canvas px-3.5 py-2.5 text-sm text-primary placeholder:text-muted/60 focus-visible:border-accent-blue"
          />
        </div>

        <div>
          <label
            htmlFor={emailId}
            className="block font-mono text-xs font-medium text-primary"
          >
            <span aria-hidden="true" className="text-accent-blue">
              &gt;{" "}
            </span>
            email
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            maxLength={160}
            autoComplete="email"
            disabled={isSubmitting}
            aria-invalid={hasError || undefined}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="mt-1.5 min-h-11 w-full rounded-xl border border-hud bg-canvas px-3.5 py-2.5 font-mono text-sm text-primary placeholder:text-muted/60 focus-visible:border-accent-blue"
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor={messageId}
              className="block font-mono text-xs font-medium text-primary"
            >
              <span aria-hidden="true" className="text-accent-blue">
                &gt;{" "}
              </span>
              message
            </label>
            <span className="font-mono text-[11px] text-muted tabular-nums">
              {message.length}/2000
            </span>
          </div>
          <textarea
            id={messageId}
            name="message"
            required
            rows={5}
            maxLength={2000}
            disabled={isSubmitting}
            aria-invalid={hasError || undefined}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What are we building or reviewing?"
            className="mt-1.5 w-full rounded-xl border border-hud bg-canvas px-3.5 py-2.5 text-sm leading-relaxed text-primary placeholder:text-muted/60 focus-visible:border-accent-blue"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex min-h-11 items-center rounded-xl bg-accent-gold px-5 py-2.5 font-mono text-xs font-medium text-accent-gold-fg transition-transform active:scale-[0.96] disabled:opacity-60"
        >
          {isSubmitting ? "Transmitting..." : "Send message"}
        </button>

        <div aria-live="polite" aria-atomic="true">
          {state.status === "success" ? (
            <p
              id={feedbackId}
              role="status"
              className="rounded-lg border border-accent-gold/60 bg-elevated px-3 py-1.5 font-mono text-xs text-primary"
            >
              {state.notice}
            </p>
          ) : null}
        </div>
      </div>

      <div aria-live="assertive" aria-atomic="true">
        {state.status === "error" ? (
          <p
            id={feedbackId}
            role="alert"
            className="mt-3 rounded-xl border border-status-error/45 bg-elevated px-3.5 py-2.5 font-mono text-xs text-status-error"
          >
            {state.error}
          </p>
        ) : null}
      </div>
    </form>
  );
}

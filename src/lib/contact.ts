import { Resend } from "resend";
import { z } from "zod";

export const CONTACT_RATE_LIMIT = 3;
export const CONTACT_RATE_WINDOW_MS = 10 * 60_000; // 10 minutes

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  message: z.string().trim().min(1, "Message cannot be empty.").max(2000),
  website: z.string().optional().default(""),
});

export type ContactSubmission = z.infer<typeof contactSubmissionSchema>;

export type ChannelDeliveryStatus = "sent" | "failed" | "skipped";

export interface ContactDeliveryReport {
  telegram: ChannelDeliveryStatus;
  email: ChannelDeliveryStatus;
}

/**
 * Strips ASCII control characters (preserving standard newlines and tabs)
 * so plain-text notifications cannot carry null bytes or terminal escapes.
 */
export function sanitizePlainText(input: string): string {
  return input
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

/**
 * Strips CR/LF and control characters from single-line email headers (e.g. Subject).
 */
export function sanitizeHeaderLine(input: string): string {
  return sanitizePlainText(input).replace(/[\r\n\t]+/g, " ").trim();
}

export function formatPlainContactText(input: {
  name: string;
  email: string;
  message: string;
}): string {
  const safeName = sanitizeHeaderLine(input.name);
  const safeEmail = sanitizeHeaderLine(input.email);
  const safeBody = sanitizePlainText(input.message);

  return [
    "New Portfolio Contact Message",
    `From: ${safeName} <${safeEmail}>`,
    "",
    safeBody,
  ].join("\n");
}

export async function sendTelegramNotification(
  input: { name: string; email: string; message: string },
  fetchImpl: typeof fetch = fetch,
): Promise<ChannelDeliveryStatus> {
  const token = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID ?? "").trim();

  if (!token || !chatId) {
    return "skipped";
  }

  const response = await fetchImpl(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // Omit parse_mode intentionally so Telegram treats all visitor text as literal plain text
      body: JSON.stringify({
        chat_id: chatId,
        text: formatPlainContactText(input),
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8_000),
    },
  );

  if (!response.ok) {
    throw new Error(`Telegram HTTP ${response.status}`);
  }

  return "sent";
}

export async function sendResendNotification(input: {
  name: string;
  email: string;
  message: string;
}): Promise<ChannelDeliveryStatus> {
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
  const toEmail = (process.env.CONTACT_TO_EMAIL ?? "").trim();

  if (!apiKey || !toEmail) {
    return "skipped";
  }

  const fromEmail =
    (process.env.CONTACT_FROM_EMAIL ?? "").trim() ||
    "Devesh Portfolio <onboarding@resend.dev>";

  const resend = new Resend(apiKey);
  const result = await resend.emails.send({
    from: fromEmail,
    to: [toEmail],
    replyTo: sanitizeHeaderLine(input.email),
    subject: `Portfolio message from ${sanitizeHeaderLine(input.name)}`,
    text: formatPlainContactText(input),
  });

  if (result.error) {
    throw new Error(result.error.message || "Resend API error");
  }

  return "sent";
}

export async function dispatchContactNotifications(
  input: { name: string; email: string; message: string },
  senders: {
    telegram?: (msg: {
      name: string;
      email: string;
      message: string;
    }) => Promise<ChannelDeliveryStatus>;
    email?: (msg: {
      name: string;
      email: string;
      message: string;
    }) => Promise<ChannelDeliveryStatus>;
  } = {},
): Promise<ContactDeliveryReport> {
  const tgSender = senders.telegram ?? sendTelegramNotification;
  const emailSender = senders.email ?? sendResendNotification;

  const [tgResult, emailResult] = await Promise.allSettled([
    tgSender(input),
    emailSender(input),
  ]);

  return {
    telegram:
      tgResult.status === "fulfilled" ? tgResult.value : "failed",
    email:
      emailResult.status === "fulfilled" ? emailResult.value : "failed",
  };
}

import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/auth/origin";
import { checkRateLimit, hashClientIp } from "@/lib/auth/rate-limit";
import {
  CONTACT_RATE_LIMIT,
  CONTACT_RATE_WINDOW_MS,
  contactSubmissionSchema,
  dispatchContactNotifications,
  sanitizeHeaderLine,
  sanitizePlainText,
} from "@/lib/contact";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  if (!verifySameOrigin(request.headers)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden request origin." },
      { status: 403 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  // Silent honeypot drop before hitting database or rate-limiter
  if (
    rawBody &&
    typeof rawBody === "object" &&
    typeof (rawBody as Record<string, unknown>).website === "string" &&
    ((rawBody as Record<string, unknown>).website as string).trim().length > 0
  ) {
    return NextResponse.json({ ok: true });
  }

  const parsed = contactSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? "Check your name, email, and message.";
    return NextResponse.json({ ok: false, error: firstIssue }, { status: 400 });
  }

  const ipHash = hashClientIp(request.headers);
  const rate = await checkRateLimit({
    key: `contact:${ipHash}`,
    limit: CONTACT_RATE_LIMIT,
    windowMs: CONTACT_RATE_WINDOW_MS,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Rate limit reached (3 messages per 10 minutes). Please wait or email directly.",
      },
      { status: 429 },
    );
  }

  const cleanPayload = {
    name: sanitizeHeaderLine(parsed.data.name),
    email: sanitizeHeaderLine(parsed.data.email),
    message: sanitizePlainText(parsed.data.message),
  };

  // Save Message to Neon Postgres FIRST so no visitor message is ever lost
  let savedId: string;
  try {
    const created = await db.message.create({
      data: {
        name: cleanPayload.name,
        email: cleanPayload.email,
        body: cleanPayload.message,
        ipHash,
        delivered: {
          telegram: "pending",
          email: "pending",
        },
      },
      select: { id: true },
    });
    savedId = created.id;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Message inbox is temporarily unavailable. Please use direct email.",
      },
      { status: 500 },
    );
  }

  // Fan out to Telegram + Resend concurrently and record delivery outcome
  const delivered = await dispatchContactNotifications(cleanPayload);

  try {
    await db.message.update({
      where: { id: savedId },
      data: {
        delivered: {
          telegram: delivered.telegram,
          email: delivered.email,
        },
      },
    });
  } catch {
    // Return success whenever the primary DB message save succeeded
  }

  return NextResponse.json({ ok: true });
}

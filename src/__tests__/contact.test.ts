import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as contactPost } from "@/app/api/contact/route";
import * as contactLib from "@/lib/contact";
import { db } from "@/lib/db";

function buildContactRequest(
  body: unknown,
  origin = "http://localhost:3000",
): Request {
  return new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: {
      host: "localhost:3000",
      origin,
      "x-forwarded-for": "203.0.113.42",
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

describe("T6.2 /api/contact validation, honeypot, rate limit, and DB-first delivery", () => {
  beforeAll(() => {
    process.env.AUTH_SECRET = "contact-test-auth-secret-32-bytes!!";
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("strips control characters and header injection newlines in plain-text formatters", () => {
    expect(contactLib.sanitizeHeaderLine("Alice\r\nBcc: victim@example.com")).toBe(
      "Alice Bcc: victim@example.com",
    );

    const formatted = contactLib.formatPlainContactText({
      name: "Alice\r\nInjected",
      email: "alice@example.com",
      message: "Hello\u0000 world\r\nLine 2",
    });
    expect(formatted).toContain("From: Alice Injected <alice@example.com>");
    expect(formatted).not.toContain("\u0000");
    expect(formatted).toContain("Hello world\nLine 2");
  });

  it("records independent Promise.allSettled channel statuses when one notification channel fails", async () => {
    const report = await contactLib.dispatchContactNotifications(
      {
        name: "Bob",
        email: "bob@example.com",
        message: "Interested in Nexus architecture.",
      },
      {
        telegram: async () => "sent",
        email: async () => {
          throw new Error("Resend sandbox restriction");
        },
      },
    );

    expect(report).toEqual({
      telegram: "sent",
      email: "failed",
    });
  });

  it("silently drops honeypot submissions without hitting the database or rate limiter", async () => {
    const querySpy = vi.spyOn(db, "$queryRaw");
    const createSpy = vi.spyOn(db.message, "create");

    const res = await contactPost(
      buildContactRequest({
        name: "Spam Bot",
        email: "bot@spam.example",
        message: "Buy cheap links",
        website: "https://spam.example",
      }),
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(querySpy).not.toHaveBeenCalled();
    expect(createSpy).not.toHaveBeenCalled();
  });

  it("enforces 3 per 10 min per IP rate limit (429) and saves Message to DB before notifications", async () => {
    // 1. Cross-origin CSRF blocked -> 403
    const csrfRes = await contactPost(
      buildContactRequest(
        { name: "Eve", email: "eve@example.com", message: "hi" },
        "https://evil.example",
      ),
    );
    expect(csrfRes.status).toBe(403);

    // 2. Over rate limit (4th attempt in 10 min) -> 429
    const queryRawSpy = vi
      .spyOn(db, "$queryRaw")
      .mockResolvedValueOnce([{ count: 4 }]);
    const limitedRes = await contactPost(
      buildContactRequest({
        name: "Recruiter",
        email: "hire@company.com",
        message: "Let's chat",
      }),
    );
    expect(limitedRes.status).toBe(429);

    // 3. Valid submission saves to DB FIRST and still returns 200 even if external notifications fail
    const callOrder: string[] = [];
    queryRawSpy.mockResolvedValueOnce([{ count: 1 }]);

    vi.spyOn(db.message, "create").mockImplementation((async () => {
      callOrder.push("db.create");
      return { id: "msg-1" };
    }) as unknown as typeof db.message.create);

    vi.spyOn(contactLib, "dispatchContactNotifications").mockImplementation(
      async () => {
        callOrder.push("notifications.dispatch");
        return { telegram: "failed", email: "failed" };
      },
    );

    const updateSpy = vi.spyOn(db.message, "update").mockImplementation((async () => {
      callOrder.push("db.update");
      return {};
    }) as unknown as typeof db.message.update);

    const okRes = await contactPost(
      buildContactRequest({
        name: "Engineering Lead",
        email: "lead@ai-startup.com",
        message: "Loved the Return-by-Checkpoint trace on ForgeTrail.",
      }),
    );

    expect(okRes.status).toBe(200);
    expect(await okRes.json()).toEqual({ ok: true });
    expect(callOrder).toEqual([
      "db.create",
      "notifications.dispatch",
      "db.update",
    ]);
    expect(updateSpy).toHaveBeenCalledWith({
      where: { id: "msg-1" },
      data: {
        delivered: {
          telegram: "failed",
          email: "failed",
        },
      },
    });
  });
});

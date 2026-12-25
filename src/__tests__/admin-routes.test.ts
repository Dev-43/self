import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
    set: (name: string, value: string, opts?: { maxAge?: number }) => {
      if (opts?.maxAge === 0) {
        cookieJar.delete(name);
      } else {
        cookieJar.set(name, value);
      }
    },
  }),
  headers: async () =>
    new Headers({
      host: "localhost:3000",
      origin: "http://localhost:3000",
    }),
}));

import { POST as loginPost } from "@/app/admin/api/auth/login/route";
import { POST as setupPost } from "@/app/admin/api/auth/setup/route";
import { POST as uploadPost } from "@/app/admin/api/upload/route";
import { hashBackupCodes } from "@/lib/auth/backup-codes";
import { encryptSecret } from "@/lib/auth/crypto";
import { ADMIN_COOKIE_NAME, signSession } from "@/lib/auth/session";
import { createTotpSetup, generateCurrentTotpCode } from "@/lib/auth/totp";
import { db } from "@/lib/db";

function sameOriginJsonRequest(url: string, body: unknown, origin = "http://localhost:3000") {
  return new Request(url, {
    method: "POST",
    headers: {
      host: "localhost:3000",
      origin,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

describe("Admin auth, setup, and upload HTTP route handlers", () => {
  beforeAll(() => {
    process.env.AUTH_SECRET = "route-test-auth-secret-32-bytes-minimum!!";
    process.env.ADMIN_SETUP_TOKEN = "route-test-setup-token-32-bytes!!";
    process.env.TOTP_ENCRYPTION_KEY =
      "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_test_token";
  });

  beforeEach(() => {
    cookieJar.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("setup route rejects cross-origin CSRF (403), invalid tokens (404), and already-sealed accounts (404)", async () => {
    const csrfRes = await setupPost(
      sameOriginJsonRequest(
        "http://localhost:3000/admin/api/auth/setup",
        { action: "passkey-options", token: process.env.ADMIN_SETUP_TOKEN },
        "https://evil.example",
      ),
    );
    expect(csrfRes.status).toBe(403);

    const wrongTokenRes = await setupPost(
      sameOriginJsonRequest("http://localhost:3000/admin/api/auth/setup", {
        action: "passkey-options",
        token: "wrong-setup-token-value-12345",
      }),
    );
    expect(wrongTokenRes.status).toBe(404);

    vi.spyOn(db.adminUser, "findFirst").mockResolvedValue({
      id: "admin-1",
      username: "devesh",
      totpSecretEnc: "enc",
      lastTotpStep: 100,
      backupCodeHashes: [],
      passkeys: [],
      failedAttempts: 0,
      lockedUntil: null,
      setupCompletedAt: new Date("2026-12-25T00:00:00.000Z"),
      createdAt: new Date("2026-12-25T00:00:00.000Z"),
      updatedAt: new Date("2026-12-25T00:00:00.000Z"),
    });

    const sealedRes = await setupPost(
      sameOriginJsonRequest("http://localhost:3000/admin/api/auth/setup", {
        action: "passkey-options",
        token: process.env.ADMIN_SETUP_TOKEN,
      }),
    );
    expect(sealedRes.status).toBe(404);
  });

  it("login route enforces IP rate limit (429), TOTP replay block (401), and single-use backup code nonce (401)", async () => {
    const totp = await createTotpSetup("devesh");
    const totpSecretEnc = encryptSecret(totp.secret);
    const liveCode = generateCurrentTotpCode(totp.secret);
    const backupHashes = hashBackupCodes(["a1b2-c3d4"]);

    const baseAdmin = {
      id: "admin-1",
      username: "devesh",
      totpSecretEnc,
      lastTotpStep: null as number | null,
      backupCodeHashes: backupHashes,
      passkeys: [],
      failedAttempts: 0,
      lockedUntil: null as Date | null,
      setupCompletedAt: new Date("2026-12-25T00:00:00.000Z"),
      createdAt: new Date("2026-12-25T00:00:00.000Z"),
      updatedAt: new Date("2026-12-25T00:00:00.000Z"),
    };

    // 1. Over IP rate limit -> 429
    const queryRawSpy = vi
      .spyOn(db, "$queryRaw")
      .mockResolvedValueOnce([{ count: 6 }]);

    const rateLimited = await loginPost(
      sameOriginJsonRequest("http://localhost:3000/admin/api/auth/login", {
        method: "totp",
        username: "devesh",
        code: liveCode,
      }),
    );
    expect(rateLimited.status).toBe(429);

    // 2. Valid TOTP -> 200 & sets pf_admin session cookie
    queryRawSpy.mockResolvedValue([{ count: 1 }]);
    const findFirstSpy = vi
      .spyOn(db.adminUser, "findFirst")
      .mockResolvedValue(baseAdmin);
    const updateManySpy = vi
      .spyOn(db.adminUser, "updateMany")
      .mockResolvedValueOnce({ count: 1 });
    const executeRawSpy = vi.spyOn(db, "$executeRaw").mockResolvedValue(1);
    vi.spyOn(db.adminUser, "update").mockResolvedValue(baseAdmin);

    const validTotpRes = await loginPost(
      sameOriginJsonRequest("http://localhost:3000/admin/api/auth/login", {
        method: "totp",
        username: "devesh",
        code: liveCode,
      }),
    );
    expect(validTotpRes.status).toBe(200);
    expect(cookieJar.get(ADMIN_COOKIE_NAME)).toBeTruthy();

    // 3. Replaying exact same TOTP step when atomic updateMany returns count=0 -> 401
    cookieJar.clear();
    updateManySpy.mockResolvedValueOnce({ count: 0 });
    const replayTotpRes = await loginPost(
      sameOriginJsonRequest("http://localhost:3000/admin/api/auth/login", {
        method: "totp",
        username: "devesh",
        code: liveCode,
      }),
    );
    expect(replayTotpRes.status).toBe(401);
    expect(executeRawSpy).toHaveBeenCalled();

    // 4. Concurrent backup-code replay blocked by consumeOneTimeValue primary-key rejection
    findFirstSpy.mockResolvedValue(baseAdmin);
    const rateCreateSpy = vi
      .spyOn(db.rateLimit, "create")
      .mockResolvedValueOnce({
        key: "once:backup-code:1",
        count: 1,
        windowStart: new Date(),
      })
      .mockRejectedValueOnce(new Error("Unique constraint failed"));

    const firstBackup = await loginPost(
      sameOriginJsonRequest("http://localhost:3000/admin/api/auth/login", {
        method: "backup",
        username: "devesh",
        code: "a1b2-c3d4",
      }),
    );
    expect(firstBackup.status).toBe(200);

    const replayBackup = await loginPost(
      sameOriginJsonRequest("http://localhost:3000/admin/api/auth/login", {
        method: "backup",
        username: "devesh",
        code: "a1b2-c3d4",
      }),
    );
    expect(replayBackup.status).toBe(401);
    expect(rateCreateSpy).toHaveBeenCalledTimes(2);
  });

  it("upload route rejects unauthenticated (401), cross-origin (403), and disguised HTML/SVG payloads (400)", async () => {
    const fakePdf = new File(
      ["<html><script>alert(1)</script></html>"],
      "resume.pdf",
      { type: "application/pdf" },
    );
    const makeForm = () => {
      const fd = new FormData();
      fd.set("kind", "resume");
      fd.set("file", fakePdf);
      return fd;
    };

    // 1. Unauthenticated -> 401
    const unauthed = await uploadPost(
      new Request("http://localhost:3000/admin/api/upload", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
        },
        body: makeForm(),
      }),
    );
    expect(unauthed.status).toBe(401);

    // 2. Cross-origin CSRF -> 403
    cookieJar.set(
      ADMIN_COOKIE_NAME,
      signSession({ userId: "admin-1", username: "devesh" }),
    );
    vi.spyOn(db.adminUser, "findUnique").mockResolvedValue({
      id: "admin-1",
      username: "devesh",
      totpSecretEnc: "enc",
      lastTotpStep: 1,
      backupCodeHashes: [],
      passkeys: [],
      failedAttempts: 0,
      lockedUntil: null,
      setupCompletedAt: new Date("2026-12-25T00:00:00.000Z"),
      createdAt: new Date("2026-12-25T00:00:00.000Z"),
      updatedAt: new Date("2026-12-25T00:00:00.000Z"),
    });

    const crossOrigin = await uploadPost(
      new Request("http://localhost:3000/admin/api/upload", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "https://attacker.example",
        },
        body: makeForm(),
      }),
    );
    expect(crossOrigin.status).toBe(403);

    // 3. Authenticated + same-origin, but disguised HTML instead of `%PDF-` magic header -> 400
    const badMagic = await uploadPost(
      new Request("http://localhost:3000/admin/api/upload", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
        },
        body: makeForm(),
      }),
    );
    expect(badMagic.status).toBe(400);
    const body = (await badMagic.json()) as { ok: boolean; error: string };
    expect(body.ok).toBe(false);
    expect(body.error).toContain("PDF");
  });
});

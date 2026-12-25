import { NextRequest } from "next/server";
import { beforeAll, describe, expect, it } from "vitest";
import {
  generateBackupCodes,
  hashBackupCodes,
  verifyAndConsumeBackupCode,
} from "@/lib/auth/backup-codes";
import {
  constantTimeEqual,
  decryptSecret,
  encryptSecret,
} from "@/lib/auth/crypto";
import {
  computeNextFailureState,
  isAccountLocked,
  LOGIN_MAX_ATTEMPTS,
} from "@/lib/auth/lockout";
import { verifySameOrigin } from "@/lib/auth/origin";
import {
  signChallengeToken,
  signSession,
  verifyChallengeToken,
  verifySession,
} from "@/lib/auth/session";
import { isValidSetupToken } from "@/lib/auth/setup";
import {
  createTotpSetup,
  generateCurrentTotpCode,
  verifyPlainTotp,
} from "@/lib/auth/totp";
import { parseStoredPasskeys } from "@/lib/auth/webauthn";
import { proxy } from "@/proxy";

describe("T5.1 hardened admin auth primitives", () => {
  beforeAll(() => {
    process.env.AUTH_SECRET = "unit-test-auth-secret-32-bytes-minimum!!";
    process.env.TOTP_ENCRYPTION_KEY =
      "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  });

  it("encrypts and decrypts TOTP secrets via AES-256-GCM and rejects tampered tags", () => {
    const cipher = encryptSecret("JBSWY3DPEHPK3PXP");
    expect(decryptSecret(cipher)).toBe("JBSWY3DPEHPK3PXP");

    const [iv, tag, body] = cipher.split(":");
    const flippedTag = `${tag.slice(0, -1)}${tag.endsWith("0") ? "1" : "0"}`;
    expect(() => decryptSecret(`${iv}:${flippedTag}:${body}`)).toThrow();
    expect(constantTimeEqual("same-token", "same-token")).toBe(true);
    expect(constantTimeEqual("same-token", "diff-token")).toBe(false);
  });

  it("signs and verifies pf_admin session & challenge HMAC tokens in constant time", () => {
    const sessionToken = signSession({ userId: "admin-1", username: "devesh" });
    expect(verifySession(sessionToken)).toEqual({
      userId: "admin-1",
      username: "devesh",
    });

    const tampered = `${sessionToken.slice(0, -2)}aa`;
    expect(verifySession(tampered)).toBeNull();

    const challengeToken = signChallengeToken("random-challenge-xyz", "login");
    expect(verifyChallengeToken(challengeToken, "login")).toBe(
      "random-challenge-xyz",
    );
    // Reject cross-purpose challenge replay (login token used on setup)
    expect(verifyChallengeToken(challengeToken, "setup")).toBeNull();
  });

  it("enforces single-use TOTP time-step replay protection and single-use backup codes", async () => {
    const setup = await createTotpSetup("devesh");
    expect(setup.otpauthUri).toContain("Devesh%20Portfolio%20Admin");
    expect(setup.qrDataUrl.startsWith("data:image/png;base64,")).toBe(true);

    const fixedEpoch = 1_800_000_000;
    const code = generateCurrentTotpCode(setup.secret, fixedEpoch);

    const first = verifyPlainTotp(code, setup.secret, null, fixedEpoch);
    expect(first.valid).toBe(true);
    expect(first.timeStep).toBe(Math.floor(fixedEpoch / 30));

    // Replaying the exact same TOTP step must fail
    const replay = verifyPlainTotp(
      code,
      setup.secret,
      first.timeStep,
      fixedEpoch,
    );
    expect(replay.valid).toBe(false);

    // Next 30-second step succeeds
    const nextCode = generateCurrentTotpCode(setup.secret, fixedEpoch + 30);
    const second = verifyPlainTotp(
      nextCode,
      setup.secret,
      first.timeStep,
      fixedEpoch + 30,
    );
    expect(second.valid).toBe(true);

    // Backup codes
    const backupCodes = generateBackupCodes(8);
    expect(backupCodes).toHaveLength(8);
    const hashes = hashBackupCodes(backupCodes);

    const consumed = verifyAndConsumeBackupCode(backupCodes[0], hashes);
    expect(consumed.valid).toBe(true);
    expect(consumed.remainingHashes).toHaveLength(7);

    const reused = verifyAndConsumeBackupCode(
      backupCodes[0],
      consumed.remainingHashes,
    );
    expect(reused.valid).toBe(false);
  });

  it("parses multiple passkey credentials (e.g. laptop + phone) safely from JSON", () => {
    const parsed = parseStoredPasskeys([
      {
        id: "cred-laptop",
        publicKey: "cHVia2V5MQ",
        counter: 2,
        transports: ["internal"],
        label: "Laptop",
        createdAt: "2026-12-25T00:00:00.000Z",
      },
      {
        id: "cred-phone",
        publicKey: "cHVia2V5Mg",
        counter: 0,
        transports: ["hybrid"],
        label: "Phone",
      },
      { malformed: true },
    ]);

    expect(parsed).toHaveLength(2);
    expect(parsed.map((p) => p.id)).toEqual(["cred-laptop", "cred-phone"]);
  });

  it("validates one-time ADMIN_SETUP_TOKEN in constant time and enforces same-origin CSRF checks", () => {
    expect(
      isValidSetupToken(
        "setup-secret-token-12345",
        "setup-secret-token-12345",
      ),
    ).toBe(true);
    expect(
      isValidSetupToken("wrong-token-12345", "setup-secret-token-12345"),
    ).toBe(false);
    // Reject weak/short setup tokens (< 16 chars)
    expect(isValidSetupToken("short", "short")).toBe(false);

    const validHeaders = new Headers({
      host: "localhost:3000",
      origin: "http://localhost:3000",
    });
    expect(verifySameOrigin(validHeaders)).toBe(true);

    const csrfHeaders = new Headers({
      host: "localhost:3000",
      origin: "https://evil.example",
    });
    expect(verifySameOrigin(csrfHeaders)).toBe(false);
  });

  it("locks account for 15 minutes upon reaching 5 failed login attempts", () => {
    const now = 1_800_000_000_000;
    const fourth = computeNextFailureState(LOGIN_MAX_ATTEMPTS - 2, now);
    expect(fourth.failedAttempts).toBe(4);
    expect(fourth.lockedUntil).toBeNull();

    const fifth = computeNextFailureState(LOGIN_MAX_ATTEMPTS - 1, now);
    expect(fifth.failedAttempts).toBe(5);
    expect(fifth.lockedUntil).not.toBeNull();
    expect(isAccountLocked(fifth.lockedUntil, now + 1000)).toBe(true);
    expect(isAccountLocked(fifth.lockedUntil, now + 16 * 60_000)).toBe(false);
  });

  it("redirects unauthenticated /admin pages to /admin/login and returns 401 on /admin/api/* in proxy", async () => {
    const dashReq = new NextRequest("http://localhost:3000/admin");
    const dashRes = await proxy(dashReq);
    expect(dashRes.status).toBe(307);
    expect(dashRes.headers.get("location")).toBe(
      "http://localhost:3000/admin/login",
    );

    const apiReq = new NextRequest("http://localhost:3000/admin/api/passkeys", {
      method: "POST",
    });
    const apiRes = await proxy(apiReq);
    expect(apiRes.status).toBe(401);

    // Valid pf_admin cookie passes proxy
    const validToken = signSession({ userId: "admin-1", username: "devesh" });
    const authedReq = new NextRequest("http://localhost:3000/admin", {
      headers: {
        cookie: `pf_admin=${validToken}`,
      },
    });
    const authedRes = await proxy(authedReq);
    expect(authedRes.status).toBe(200);
  });
});

import crypto from "node:crypto";

const GCM_IV_BYTES = 12;
const GCM_TAG_BYTES = 16;

function getEncryptionKey(): Buffer {
  const rawKey = (process.env.TOTP_ENCRYPTION_KEY ?? "").trim();
  if (rawKey.length < 16) {
    throw new Error(
      "TOTP_ENCRYPTION_KEY must be set (64 hex chars recommended)",
    );
  }
  if (/^[0-9a-fA-F]{64}$/.test(rawKey)) {
    return Buffer.from(rawKey, "hex");
  }
  return crypto.createHash("sha256").update(rawKey).digest();
}

/**
 * Encrypts plaintext using AES-256-GCM (iv:authTag:ciphertext in hex).
 */
export function encryptSecret(plainText: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(GCM_IV_BYTES);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv, {
    authTagLength: GCM_TAG_BYTES,
  });

  let encrypted = cipher.update(plainText, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");

  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

/**
 * Decrypts AES-256-GCM ciphertext created by encryptSecret.
 */
export function decryptSecret(cipherText: string): string {
  const key = getEncryptionKey();
  const parts = cipherText.split(":");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted secret format");
  }

  const [ivHex, authTagHex, encryptedHex] = parts;
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");

  if (iv.length !== GCM_IV_BYTES || authTag.length !== GCM_TAG_BYTES) {
    throw new Error("Invalid AES-GCM IV or authentication tag length");
  }

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv, {
    authTagLength: GCM_TAG_BYTES,
  });
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encryptedHex, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

export function sha256(value: string): string {
  return crypto.createHash("sha256").update(value.trim()).digest("hex");
}

/**
 * Constant-time string comparison via SHA-256 digest equality.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return a.length === b.length && crypto.timingSafeEqual(hashA, hashB);
}

import path from "node:path";
import { z } from "zod";
import { parseAgentTrace } from "@/lib/agent-trace";

export const MAX_RESUME_PDF_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PROJECT_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function splitCsvList(raw: string | undefined | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function sanitizeUploadBasename(rawFilename: string): string {
  const base = path.basename(rawFilename || "upload");
  const clean = base
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean.slice(0, 64) || "file";
}

/**
 * Server-side validation for Resume PDF uploads:
 * Checks declared MIME, byte size <= 5 MB, AND `%PDF-` magic header bytes.
 */
export function validateResumePdfUpload(
  meta: { type: string; size: number; name: string },
  headerBytes: Uint8Array,
): { ok: true } | { ok: false; error: string } {
  if (meta.size <= 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }
  if (meta.size > MAX_RESUME_PDF_BYTES) {
    return { ok: false, error: "Resume PDF must be 5 MB or smaller." };
  }
  if (meta.type !== "application/pdf") {
    return { ok: false, error: "Only application/pdf files are accepted." };
  }
  // %PDF- magic bytes: 0x25 0x50 0x44 0x46 0x2D
  if (
    headerBytes.length < 5 ||
    headerBytes[0] !== 0x25 ||
    headerBytes[1] !== 0x50 ||
    headerBytes[2] !== 0x44 ||
    headerBytes[3] !== 0x46 ||
    headerBytes[4] !== 0x2d
  ) {
    return { ok: false, error: "File header is not a valid PDF document." };
  }
  return { ok: true };
}

/**
 * Server-side validation for Project image uploads (PNG, JPEG, WebP only; no SVG).
 */
export function validateProjectImageUpload(
  meta: { type: string; size: number; name: string },
  headerBytes: Uint8Array,
): { ok: true; ext: string } | { ok: false; error: string } {
  if (meta.size <= 0 || meta.size > MAX_PROJECT_IMAGE_BYTES) {
    return { ok: false, error: "Image must be between 1 byte and 4 MB." };
  }

  const isPng =
    meta.type === "image/png" &&
    headerBytes.length >= 8 &&
    headerBytes[0] === 0x89 &&
    headerBytes[1] === 0x50 &&
    headerBytes[2] === 0x4e &&
    headerBytes[3] === 0x47;

  if (isPng) return { ok: true, ext: "png" };

  const isJpeg =
    meta.type === "image/jpeg" &&
    headerBytes.length >= 3 &&
    headerBytes[0] === 0xff &&
    headerBytes[1] === 0xd8 &&
    headerBytes[2] === 0xff;

  if (isJpeg) return { ok: true, ext: "jpg" };

  const isWebp =
    meta.type === "image/webp" &&
    headerBytes.length >= 12 &&
    headerBytes[0] === 0x52 &&
    headerBytes[1] === 0x49 &&
    headerBytes[2] === 0x46 &&
    headerBytes[3] === 0x46 &&
    headerBytes[8] === 0x57 &&
    headerBytes[9] === 0x45 &&
    headerBytes[10] === 0x42 &&
    headerBytes[11] === 0x50;

  if (isWebp) return { ok: true, ext: "webp" };

  return {
    ok: false,
    error: "Only PNG, JPEG, or WebP images are allowed.",
  };
}

export const projectFormSchema = z.object({
  id: z.string().max(80).optional(),
  slug: z.string().trim().min(1).max(80).regex(slugRegex, "Invalid slug"),
  title: z.string().trim().min(1).max(160),
  tier: z.enum(["flagship", "mission", "training"]),
  status: z.enum([
    "Shipped",
    "Live",
    "Prototype",
    "HackathonEntry",
    "InProgress",
    "Learning",
    "Paused",
  ]),
  startDate: z.string().trim().min(1).max(48),
  endDate: z.string().trim().max(48).optional(),
  tagsCsv: z.string().max(400).optional(),
  summary: z.string().trim().min(1).max(500),
  problem: z.string().trim().max(2000).optional(),
  approach: z.string().trim().max(3000).optional(),
  result: z.string().trim().max(2000).optional(),
  stackCsv: z.string().max(600).optional(),
  sourceUrl: z.string().trim().max(300).optional(),
  liveUrl: z.string().trim().max(300).optional(),
  demoUrl: z.string().trim().max(300).optional(),
  metric: z.string().trim().max(200).optional(),
  versionsJson: z.string().trim().max(4000).optional(),
  traceJson: z.string().trim().max(8000).optional(),
  dossierMd: z.string().max(40_000).optional(),
  imagesCsv: z.string().max(2000).optional(),
  githubRepo: z.string().trim().max(120).optional(),
  sortWeight: z.coerce.number().int().min(-1000).max(10_000).default(0),
  published: z.boolean().default(false),
});

export function parseOptionalVersionsJson(
  raw: string | undefined,
): Record<string, string> | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  const parsed: unknown = JSON.parse(trimmed);
  const recordSchema = z.record(z.string().min(1), z.string().min(1));
  return recordSchema.parse(parsed);
}

export function parseOptionalTraceJson(raw: string | undefined): unknown | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  const parsed: unknown = JSON.parse(trimmed);
  const validated = parseAgentTrace(parsed);
  if (!validated) {
    throw new Error("Invalid agent trace JSON array");
  }
  return validated;
}

export const reorderProjectsSchema = z.object({
  orderedIds: z.array(z.string().min(1).max(80)).min(1).max(200),
});

export const hackathonFormSchema = z.object({
  id: z.string().max(80).optional(),
  event: z.string().trim().min(1).max(160),
  organiser: z.string().trim().min(1).max(160),
  date: z.string().trim().min(1).max(48),
  projectId: z.string().trim().max(80).optional(),
  result: z.string().trim().min(1).max(160),
  crewCsv: z.string().max(400).optional(),
  proofUrl: z.string().trim().max(300).optional(),
  published: z.boolean().default(false),
});

export const timelineFormSchema = z.object({
  id: z.string().max(80).optional(),
  date: z.string().trim().min(1).max(64),
  title: z.string().trim().min(1).max(200),
  kind: z.enum(["education", "leadership", "milestone"]),
  body: z.string().trim().max(1000).optional(),
  published: z.boolean().default(false),
});

export const skillFormSchema = z.object({
  id: z.string().max(80).optional(),
  name: z.string().trim().min(1).max(80),
  group: z.enum(["Languages", "AI", "Backend", "Frontend", "Security"]),
  projectIdsCsv: z.string().max(600).optional(),
});

export const writeupFormSchema = z.object({
  id: z.string().max(80).optional(),
  slug: z.string().trim().min(1).max(80).regex(slugRegex, "Invalid slug"),
  title: z.string().trim().min(1).max(200),
  bodyMd: z.string().trim().min(1).max(40_000),
  order: z.coerce.number().int().min(0).max(1000).default(0),
  published: z.boolean().default(false),
});

export const siteSettingsFormSchema = z.object({
  name: z.string().trim().min(1).max(120),
  classLine: z.string().trim().min(1).max(160),
  valueLine: z.string().trim().min(1).max(240),
  location: z.string().trim().min(1).max(120),
  openTo: z.string().trim().min(1).max(160),
  availability: z.string().trim().min(1).max(120),
  nowBuilding: z.string().trim().min(1).max(240),
  nowLearning: z.string().trim().min(1).max(240),
  resumeUrl: z.string().trim().min(1).max(500),
  github: z.string().trim().url().max(300),
  linkedin: z.string().trim().url().max(300),
  email: z.string().trim().email().max(160),
});

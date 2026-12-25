import { describe, expect, it } from "vitest";
import {
  MAX_RESUME_PDF_BYTES,
  projectFormSchema,
  sanitizeUploadBasename,
  validateProjectImageUpload,
  validateResumePdfUpload,
} from "@/lib/admin-schemas";

describe("T5.5 admin Zod schemas & upload validation", () => {
  it("enforces PDF type, <= 5 MB size, and %PDF- magic header bytes on resume uploads", () => {
    const validPdfHeader = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);
    expect(
      validateResumePdfUpload(
        { type: "application/pdf", size: 250_000, name: "resume.pdf" },
        validPdfHeader,
      ),
    ).toEqual({ ok: true });

    // Reject oversized (> 5 MB)
    expect(
      validateResumePdfUpload(
        {
          type: "application/pdf",
          size: MAX_RESUME_PDF_BYTES + 1,
          name: "huge.pdf",
        },
        validPdfHeader,
      ).ok,
    ).toBe(false);

    // Reject spoofed MIME with HTML bytes
    const htmlHeader = new Uint8Array([0x3c, 0x68, 0x74, 0x6d, 0x6c]);
    expect(
      validateResumePdfUpload(
        { type: "application/pdf", size: 1024, name: "spoof.pdf" },
        htmlHeader,
      ).ok,
    ).toBe(false);
  });

  it("rejects SVG/invalid image uploads and strips path traversal sequences from filenames", () => {
    const svgHeader = new Uint8Array([0x3c, 0x73, 0x76, 0x67]);
    expect(
      validateProjectImageUpload(
        { type: "image/svg+xml", size: 512, name: "xss.svg" },
        svgHeader,
      ).ok,
    ).toBe(false);

    const pngHeader = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    expect(
      validateProjectImageUpload(
        { type: "image/png", size: 40_000, name: "shot.png" },
        pngHeader,
      ),
    ).toEqual({ ok: true, ext: "png" });

    expect(sanitizeUploadBasename("..\\..\\etc\\passwd")).toBe("passwd");
  });

  it("validates project CRUD schema slugs and fields", () => {
    const valid = projectFormSchema.safeParse({
      slug: "nexus-v2",
      title: "Nexus",
      tier: "flagship",
      status: "Live",
      startDate: "2026",
      summary: "Adaptive learning platform.",
      sortWeight: "100",
      published: true,
    });
    expect(valid.success).toBe(true);

    const badSlug = projectFormSchema.safeParse({
      slug: "../Bad Slug!",
      title: "Nexus",
      tier: "flagship",
      status: "Live",
      startDate: "2026",
      summary: "Adaptive learning platform.",
    });
    expect(badSlug.success).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { formatIstTime } from "@/components/hero/IstClock";
import { deriveTopStack } from "@/components/hero/RecruiterTldrCard";
import { SEED_PROJECTS } from "@/data/seed";
import { resolveResumeHref } from "@/lib/resume";

describe("T1.1 hero helpers", () => {
  it("formats UTC timestamps strictly in Asia/Kolkata (UTC+05:30)", () => {
    const sample = new Date("2026-12-24T00:00:00.000Z");
    expect(formatIstTime(sample)).toBe("05:30:00 IST");
  });

  it("allow-lists resume URLs and falls back to #contact for placeholders or unsafe schemes", () => {
    expect(resolveResumeHref("[BLANK: resume PDF URL]")).toEqual({
      href: "#contact",
      isExternal: false,
      isPlaceholder: true,
    });
    expect(resolveResumeHref("javascript:alert(1)")).toEqual({
      href: "#contact",
      isExternal: false,
      isPlaceholder: true,
    });
    expect(resolveResumeHref("//evil.example/resume.pdf")).toEqual({
      href: "#contact",
      isExternal: false,
      isPlaceholder: true,
    });
    expect(resolveResumeHref("/resume.pdf")).toEqual({
      href: "/resume.pdf",
      isExternal: false,
      isPlaceholder: false,
    });
    expect(
      resolveResumeHref("https://blob.vercel-storage.com/devesh-resume.pdf"),
    ).toEqual({
      href: "https://blob.vercel-storage.com/devesh-resume.pdf",
      isExternal: true,
      isPlaceholder: false,
    });
  });

  it("derives deduplicated top stack ordered by frequency across flagships", () => {
    const flagships = SEED_PROJECTS.filter(
      (p) => p.published && p.tier === "flagship",
    );
    const top = deriveTopStack(flagships, 6);
    expect(top.length).toBe(6);
    expect(new Set(top).size).toBe(6);
    expect(top).toContain("TypeScript");
  });
});

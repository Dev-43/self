import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
} from "@/lib/security-headers";

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.name.endsWith(".tsx")) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("T8.4 & T8.5 security headers and next/image public discipline", () => {
  it("emits strict production CSP without unsafe-eval alongside X-Frame-Options: DENY, Referrer-Policy, and Permissions-Policy", () => {
    const prodCsp = buildContentSecurityPolicy(false);
    expect(prodCsp).toContain("default-src 'self'");
    expect(prodCsp).toContain("object-src 'none'");
    expect(prodCsp).toContain("frame-ancestors 'none'");
    expect(prodCsp).not.toContain("'unsafe-eval'");

    const headers = buildSecurityHeaders(false);
    const byKey = new Map(headers.map((h) => [h.key, h.value]));

    expect(byKey.get("Content-Security-Policy")).toBe(prodCsp);
    expect(byKey.get("X-Frame-Options")).toBe("DENY");
    expect(byKey.get("X-Content-Type-Options")).toBe("nosniff");
    expect(byKey.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(byKey.get("Permissions-Policy")).toContain("camera=()");
  });

  it("uses next/image rather than raw <img> tags across all public UI components", () => {
    const componentsRoot = path.resolve(process.cwd(), "src/components");
    const publicFiles = walkFiles(componentsRoot).filter(
      (f) => !f.includes(`${path.sep}admin${path.sep}`),
    );

    for (const file of publicFiles) {
      const source = fs.readFileSync(file, "utf8");
      expect(source).not.toMatch(/<img\b/);
    }
  });
});

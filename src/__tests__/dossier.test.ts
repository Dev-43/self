import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROJECT_MERMAID,
  disableRawHtmlInMarkdown,
} from "@/lib/markdown-safety";

describe("T2.3 dossier Markdown safety & architecture fallbacks", () => {
  it("escapes raw HTML tags outside code spans while preserving code blocks", () => {
    const input = [
      "Hello <script>alert(1)</script> and <img src=x onerror=alert(1)>",
      "Inline `<div class=\"ok\">` stays literal.",
      "```ts",
      "const el: Array<string> = [];",
      "```",
    ].join("\n");

    const sanitized = disableRawHtmlInMarkdown(input);
    expect(sanitized).not.toContain("<script>");
    expect(sanitized).not.toContain("<img");
    expect(sanitized).toContain("&lt;script>alert(1)&lt;/script>");
    expect(sanitized).toContain('`<div class="ok">`');
    expect(sanitized).toContain("Array<string>");
  });

  it("provides resume-verified Mermaid flowcharts for all three seed flagships", () => {
    expect(DEFAULT_PROJECT_MERMAID.nexus).toContain("flowchart LR");
    expect(DEFAULT_PROJECT_MERMAID.forgetrail).toContain("flowchart LR");
    expect(DEFAULT_PROJECT_MERMAID.crosscheck).toContain("flowchart LR");
  });
});

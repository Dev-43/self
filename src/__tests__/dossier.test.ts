import { describe, expect, it } from "vitest";
import { parseAgentTrace } from "@/lib/agent-trace";
import {
  DEFAULT_PROJECT_MERMAID,
  disableRawHtmlInMarkdown,
  isSafeSvgAttribute,
} from "@/lib/markdown-safety";

describe("T2.3 dossier Markdown safety & architecture fallbacks", () => {
  it("blocks event handlers, tab-obfuscated javascript:, and data: attributes on rendered SVGs", () => {
    expect(isSafeSvgAttribute("onload", "alert(1)")).toBe(false);
    expect(isSafeSvgAttribute("href", "javascript:alert(1)")).toBe(false);
    expect(isSafeSvgAttribute("href", "java\tscript:alert(1)")).toBe(false);
    expect(isSafeSvgAttribute("xlink:href", "data:text/html,<script>1</script>")).toBe(
      false,
    );
    expect(isSafeSvgAttribute("href", "//evil.example/payload")).toBe(false);

    expect(isSafeSvgAttribute("href", "#mermaid-node-1")).toBe(true);
    expect(isSafeSvgAttribute("href", "/projects/nexus")).toBe(true);
    expect(isSafeSvgAttribute("href", "https://github.com/Dev-43")).toBe(true);
    expect(isSafeSvgAttribute("marker-end", "url(#arrowhead)")).toBe(true);
  });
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

  it("validates per-project agent trace JSON and rejects malformed payloads", () => {
    expect(parseAgentTrace(null)).toBeNull();
    expect(parseAgentTrace([])).toBeNull();
    expect(parseAgentTrace([{ step: "unknown", detail: "bad" }])).toBeNull();

    const valid = parseAgentTrace([
      { step: "plan", detail: "Checkpoint saved", durationMs: 900 },
      { step: "fail", detail: "Schema mismatch" },
      { step: "rewind", detail: "Restore checkpoint" },
      { step: "verified", detail: "Output locked" },
    ]);
    expect(valid).toHaveLength(4);
    expect(valid?.[0].durationMs).toBe(900);
    expect(valid?.[3].durationMs).toBe(2400);
  });
});

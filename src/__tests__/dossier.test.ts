import { describe, expect, it } from "vitest";
import { parseAgentTrace } from "@/lib/agent-trace";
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

const FENCED_OR_INLINE_CODE = /(```[\s\S]*?```|`[^`\n]+`)/g;

/**
 * Disables raw HTML tags in Markdown while leaving fenced and inline code untouched.
 * Pairs with next-mdx-remote `format: "md"` so untrusted/admin Markdown never
 * renders raw HTML elements or script tags.
 */
export function disableRawHtmlInMarkdown(markdown: string): string {
  return markdown
    .split(FENCED_OR_INLINE_CODE)
    .map((segment, index) => {
      // Odd indices are matched code fences / inline code spans
      if (index % 2 === 1) {
        return segment;
      }
      return segment.replace(/<(?=[A-Za-z!/])/g, "&lt;");
    })
    .join("");
}

/**
 * Resume-sourced architecture flowcharts for flagship projects when no custom
 * Mermaid block has been saved in `dossierMd` yet. Uses strictly facts from
 * Devesh_Dolas_Resume_v3.docx.
 */
export const DEFAULT_PROJECT_MERMAID: Readonly<Record<string, string>> = {
  nexus: `flowchart LR
  U["Learner"] --> NX["Next.js App + Supabase RLS"]
  NX -->|"REST + SSE"| FA["FastAPI + 40 RPM Limiter"]
  FA --> LG["9-Node LangGraph StateGraph"]
  LG -->|"Primary"| NIM["NVIDIA NIM"]
  LG -->|"Fallback"| GEM["Gemini"]
  LG -->|"LLM error"| OFF["Deterministic Offline Fallback"]`,
  forgetrail: `flowchart LR
  EXT["VS Code Extension"] --> MCP["Local MCP Streamable HTTP"]
  MCP --> PG["Path-Guard Sandbox"]
  PG --> SM["Run State Machine (12k Budget)"]
  SM --> EQ["Atomic Edit Queue + Byte Undo"]
  EQ --> DIFF["VS Code Native Diff Approval (<100ms Stop)"]`,
  crosscheck: `flowchart LR
  AG["Untrusted AI Agent"] --> SB["Hardened Docker Sandbox"]
  SB --> VF["Behavior Verification"]
  VF --> REP["ERC-8004 On-Chain Reputation"]
  VF --> PAY["x402 Agent Payment Settlement"]`,
};

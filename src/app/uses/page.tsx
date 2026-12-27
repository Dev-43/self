import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings, getSkills } from "@/lib/content";

const usesTitle = "Uses & Stack | Devesh Dolas";
const usesDescription =
  "Languages, agent orchestration frameworks, backend infrastructure, and developer tools I use.";

export const metadata: Metadata = {
  title: usesTitle,
  description: usesDescription,
  alternates: {
    canonical: "/uses",
  },
  openGraph: {
    type: "website",
    url: "/uses",
    title: usesTitle,
    description: usesDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: usesTitle,
    description: usesDescription,
  },
};

const USES_SECTIONS = [
  {
    title: "Agent & LLM Stack",
    items: [
      "LangGraph & LangChain for stateful multi-node agent workflows and checkpoint recovery.",
      "Model Context Protocol (MCP) Streamable HTTP servers for local IDE tool execution.",
      "Pydantic structured outputs with multi-model failover (NVIDIA NIM, Gemini) and deterministic fallbacks.",
    ],
  },
  {
    title: "Backend, Data & Security",
    items: [
      "FastAPI (Python) and Next.js App Router (TypeScript) for APIs and SSE streaming.",
      "PostgreSQL with Prisma and Supabase (Row-Level Security, Auth), plus Redis and sliding-window rate limiting.",
      "Docker container sandboxing, WebAuthn passkeys, TOTP + AES-256-GCM, and BCrypt.",
    ],
  },
  {
    title: "Workstation & Editor",
    items: [
      "VS Code + VS Code Extension API for daily development and custom coding-agent extensions.",
      "Git, Vercel, and Render for previews, cron syncs, and production deployments.",
      "[BLANK: hardware & peripheral notes in owner words]",
    ],
  },
] as const;

export default async function UsesPage() {
  const [settings, skills] = await Promise.all([
    getSiteSettings(),
    getSkills(),
  ]);

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-3xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"
    >
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center rounded-lg border border-hud bg-surface px-3.5 py-1.5 font-mono text-xs text-muted transition-colors hover:border-accent-blue hover:text-primary"
        >
          Back to home
        </Link>
      </div>

      <header>
        <p className="font-mono text-xs text-muted">/uses</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold text-primary sm:text-4xl">
          Tools, Stack &amp; Environment
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          What {settings.name} uses to build and verify agentic AI and backend systems ({skills.length} tracked skills).
        </p>
      </header>

      <div className="mt-8 space-y-6">
        {USES_SECTIONS.map((group) => (
          <section
            key={group.title}
            className="rounded-2xl border border-hud bg-surface p-6"
          >
            <h2 className="font-heading text-xl font-semibold text-primary">
              {group.title}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-primary/90 sm:text-base">
              {group.items.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}

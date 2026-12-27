import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { CommandPaletteHost } from "@/components/delight/CommandPaletteHost";
import { THEME_INIT_SCRIPT } from "@/components/shell/PreferencesProvider";
import { SiteShell } from "@/components/shell/SiteShell";
import { fontVariablesClass } from "@/lib/fonts";
import { getSiteOrigin } from "@/lib/seo";
import "./globals.css";

const siteOrigin = getSiteOrigin();
const defaultTitle = "Devesh Dolas | Agent Systems & Backend Engineer";
const defaultDescription =
  "I build agentic AI and LLM systems end to end — stateful LangGraph architectures, MCP coding agents, and hardened backend services.";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B1120" },
    { media: "(prefers-color-scheme: light)", color: "#F6F4EF" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: defaultTitle,
  description: defaultDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Devesh Dolas",
    title: defaultTitle,
    description: defaultDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fontVariablesClass} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script>{THEME_INIT_SCRIPT}</script>
      </head>
      <body className="min-h-full flex flex-col bg-canvas font-sans text-primary">
        <SiteShell>{children}</SiteShell>
        <Suspense fallback={null}>
          <CommandPaletteHost />
        </Suspense>
      </body>
    </html>
  );
}

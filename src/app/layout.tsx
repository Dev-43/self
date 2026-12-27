import type { Metadata } from "next";
import { Suspense } from "react";
import { CommandPaletteHost } from "@/components/delight/CommandPaletteHost";
import { THEME_INIT_SCRIPT } from "@/components/shell/PreferencesProvider";
import { SiteShell } from "@/components/shell/SiteShell";
import { fontVariablesClass } from "@/lib/fonts";
import { resolveSafeUrl } from "@/lib/urls";
import "./globals.css";

const siteOrigin =
  resolveSafeUrl(process.env.NEXT_PUBLIC_SITE_URL)?.href ??
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: "Devesh Dolas | Agent Engineer",
  description: "I build agentic AI and LLM systems end to end.",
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

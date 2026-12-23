import type { Metadata } from "next";
import { THEME_INIT_SCRIPT } from "@/components/shell/PreferencesProvider";
import { SiteShell } from "@/components/shell/SiteShell";
import { fontVariablesClass } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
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
      </body>
    </html>
  );
}

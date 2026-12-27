import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin | Devesh Dolas",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas font-sans text-primary">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl px-4 py-12 font-mono text-xs text-muted">
            Loading admin workspace...
          </div>
        }
      >
        {children}
      </Suspense>
    </div>
  );
}

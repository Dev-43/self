import Link from "next/link";
import type { SeedSiteSettings } from "@/data/seed";
import { resolveResumeHref } from "@/lib/resume";
import { resolveSafeUrl } from "@/lib/urls";

export function SiteFooter({ settings }: { settings: SeedSiteSettings }) {
  const resume = resolveResumeHref(settings.resumeUrl);
  const githubUrl =
    resolveSafeUrl(settings.socials.github)?.href ??
    "https://github.com/Dev-43";
  const linkedinUrl =
    resolveSafeUrl(settings.socials.linkedin)?.href ??
    "https://www.linkedin.com/in/devesh-dolas4353";

  return (
    <footer className="mt-12 border-t border-hud pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-heading text-base font-semibold text-primary">
            {settings.name}
          </p>
          <p className="mt-0.5 font-mono text-xs text-muted">
            {settings.location}
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-4 font-mono text-xs"
        >
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center text-muted transition-colors hover:text-primary"
          >
            GitHub
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center text-muted transition-colors hover:text-primary"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${settings.socials.email}`}
            className="inline-flex min-h-10 items-center text-muted transition-colors hover:text-primary"
          >
            Email
          </a>
          <a
            href={resume.href}
            target={resume.isExternal ? "_blank" : undefined}
            rel={resume.isExternal ? "noopener noreferrer" : undefined}
            data-track-resume="true"
            className="inline-flex min-h-10 items-center text-muted transition-colors hover:text-primary"
          >
            Resume
          </a>
          <Link
            href="/uses"
            className="inline-flex min-h-10 items-center text-muted transition-colors hover:text-primary"
          >
            /uses
          </Link>
        </nav>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { resolveResumeHref } from "@/lib/resume";
import { resolveSafeUrl } from "@/lib/urls";

interface SocialDockProps {
  github: string;
  linkedin: string;
  email: string;
  resumeUrl: string;
}

export function SocialDock({
  github,
  linkedin,
  email,
  resumeUrl,
}: SocialDockProps) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const githubHref =
    resolveSafeUrl(github)?.href ?? "https://github.com/Dev-43";
  const linkedinHref =
    resolveSafeUrl(linkedin)?.href ??
    "https://www.linkedin.com/in/devesh-dolas4353";
  const resume = resolveResumeHref(resumeUrl);

  const resumeIcon = (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
      <path d="M10 9H8" />
    </svg>
  );

  return (
    <aside
      aria-label="Social and contact links"
      className="flex justify-center pb-8 pt-2 md:fixed md:bottom-6 md:right-6 md:z-30 md:block md:p-0"
    >
      <ul className="flex items-center gap-1 rounded-2xl border border-hud bg-surface/90 p-1.5 shadow-lg shadow-black/20 backdrop-blur-md md:flex-col">
        <li>
          <a
            href={githubHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="flex h-10 w-10 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-elevated hover:text-primary"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
              <path d="M9 18c-4.51 2-5-2-7-2" />
            </svg>
          </a>
        </li>
        <li>
          <a
            href={linkedinHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            className="flex h-10 w-10 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-elevated hover:text-primary"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
              <rect width="4" height="12" x="2" y="9" />
              <circle cx="4" cy="4" r="2" />
            </svg>
          </a>
        </li>
        <li>
          <a
            href={`mailto:${email}`}
            aria-label={`Email ${email}`}
            className="flex h-10 w-10 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-elevated hover:text-primary"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </a>
        </li>
        <li>
          {resume.isExternal ? (
            <a
              href={resume.href}
              target="_blank"
              rel="noopener noreferrer"
              data-track-resume="true"
              aria-label="Open Resume PDF"
              className="flex h-10 w-10 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-elevated hover:text-primary"
            >
              {resumeIcon}
            </a>
          ) : (
            <Link
              href={resume.isPlaceholder ? "/#contact" : resume.href}
              data-track-resume="true"
              aria-label={
                resume.isPlaceholder
                  ? "Resume (jump to Contact)"
                  : "Open Resume"
              }
              className="flex h-10 w-10 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-elevated hover:text-primary"
            >
              {resumeIcon}
            </Link>
          )}
        </li>
      </ul>
    </aside>
  );
}

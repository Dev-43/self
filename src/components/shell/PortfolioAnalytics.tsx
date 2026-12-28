"use client";

import { track } from "@vercel/analytics";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { useEffect, useSyncExternalStore } from "react";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function isAnalyticsHostEnabled(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  return normalized.length > 0 && !LOCAL_HOSTS.has(normalized);
}

export function redactAdminAnalyticsEvent(
  event: BeforeSendEvent,
): BeforeSendEvent | null {
  try {
    const pathname = new URL(event.url, "http://localhost").pathname;
    if (pathname.startsWith("/admin")) {
      return null;
    }
  } catch {
    if (event.url.includes("/admin")) {
      return null;
    }
  }
  return event;
}

const noopSubscribe = () => () => {};

export function PortfolioAnalytics() {
  const enabled = useSyncExternalStore(
    noopSubscribe,
    () => isAnalyticsHostEnabled(window.location.hostname),
    () => false,
  );

  useEffect(() => {
    if (!enabled) return undefined;

    function onDocumentClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const projectEl = target.closest("[data-track-project]");
      if (projectEl) {
        const slug = projectEl.getAttribute("data-track-project") ?? "unknown";
        const kind = projectEl.getAttribute("data-track-kind") ?? "link";
        track("project_click", { slug, kind });
      }

      const resumeEl = target.closest("[data-track-resume]");
      if (resumeEl) {
        track("resume_download");
      }
    }

    function onResumeCustom() {
      track("resume_download");
    }

    function onContactSent() {
      track("contact_sent");
    }

    function onProjectCustom(event: Event) {
      const detail = (event as CustomEvent<{ slug?: string }>).detail;
      track("project_click", {
        slug: detail?.slug ?? "unknown",
        kind: "palette",
      });
    }

    document.addEventListener("click", onDocumentClick);
    window.addEventListener("pf:resume-click", onResumeCustom);
    window.addEventListener("pf:contact-sent", onContactSent);
    window.addEventListener("pf:project-click", onProjectCustom);

    return () => {
      document.removeEventListener("click", onDocumentClick);
      window.removeEventListener("pf:resume-click", onResumeCustom);
      window.removeEventListener("pf:contact-sent", onContactSent);
      window.removeEventListener("pf:project-click", onProjectCustom);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return <Analytics beforeSend={redactAdminAnalyticsEvent} />;
}

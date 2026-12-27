import { CopyEmailButton } from "@/components/delight/CopyEmailButton";
import type { SeedSiteSettings } from "@/data/seed";
import { resolveSafeUrl } from "@/lib/urls";
import { ContactTerminalForm } from "./ContactTerminalForm";

export function ContactSection({ settings }: { settings: SeedSiteSettings }) {
  const linkedinUrl =
    resolveSafeUrl(settings.socials.linkedin)?.href ??
    "https://www.linkedin.com/in/devesh-dolas4353";
  const githubUrl =
    resolveSafeUrl(settings.socials.github)?.href ??
    "https://github.com/Dev-43";

  return (
    <section
      id="contact"
      aria-labelledby="heading-contact"
      className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2
            id="heading-contact"
            className="font-heading text-2xl font-semibold text-primary sm:text-3xl"
          >
            <span data-lore-only>Send a Message / </span>
            <span>Contact</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            Open to {settings.openTo.toLowerCase()} roles and agentic systems
            collaborations. Messages save directly to the inbox and forward via
            Telegram and email.
          </p>

          <dl className="mt-6 space-y-3 font-mono text-xs">
            <div className="rounded-xl border border-hud bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <dt className="text-muted">Direct email</dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${settings.socials.email}`}
                      className="text-primary underline decoration-accent-gold underline-offset-4 hover:text-accent-gold"
                    >
                      {settings.socials.email}
                    </a>
                  </dd>
                </div>
                <CopyEmailButton email={settings.socials.email} />
              </div>
            </div>

            <div className="rounded-xl border border-hud bg-surface p-4">
              <dt className="text-muted">LinkedIn &amp; GitHub</dt>
              <dd className="mt-1 flex flex-wrap items-center gap-4">
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline decoration-accent-blue underline-offset-4 hover:text-accent-blue"
                >
                  in/devesh-dolas4353
                </a>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline decoration-accent-blue underline-offset-4 hover:text-accent-blue"
                >
                  github.com/Dev-43
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <ContactTerminalForm />
        </div>
      </div>
    </section>
  );
}

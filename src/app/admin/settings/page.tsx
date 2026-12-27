import { saveSettingsAction } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { SettingsUploadControls } from "@/components/admin/SettingsUploadControls";
import { SEED_SITE_SETTINGS } from "@/data/seed";
import { requireAdmin } from "@/lib/auth/guard";
import { parseStoredPasskeys } from "@/lib/auth/webauthn";
import { getSiteSettings } from "@/lib/content";

export const instant = false;

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  const settings = await getSiteSettings();
  const passkeys = parseStoredPasskeys(admin.passkeys);

  return (
    <>
      <AdminNav username={admin.username} />
      <main
        id="main-content"
        className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6"
      >
        <section className="rounded-2xl border border-hud bg-surface p-6">
          <h1 className="font-heading text-2xl font-semibold text-primary">
            Site Settings
          </h1>
          <p className="mt-1 text-sm text-muted">
            Hero Status Window copy, availability, Currently Building strip, and social links.
          </p>

          <form action={saveSettingsAction} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="set-name"
                  className="block font-mono text-xs text-muted"
                >
                  Name
                </label>
                <input
                  id="set-name"
                  name="name"
                  required
                  defaultValue={settings.name}
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 text-sm text-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="set-class"
                  className="block font-mono text-xs text-muted"
                >
                  Class Line (Lore Mode)
                </label>
                <input
                  id="set-class"
                  name="classLine"
                  required
                  defaultValue={settings.classLine}
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 font-mono text-xs text-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="set-value"
                className="block font-mono text-xs text-muted"
              >
                One-line Value Statement
              </label>
              <input
                id="set-value"
                name="valueLine"
                required
                defaultValue={settings.valueLine}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 text-sm text-primary"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="set-loc"
                  className="block font-mono text-xs text-muted"
                >
                  Location
                </label>
                <input
                  id="set-loc"
                  name="location"
                  required
                  defaultValue={settings.location}
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 text-sm text-primary"
                />
              </div>
              <div>
                <label
                  htmlFor="set-opento"
                  className="block font-mono text-xs text-muted"
                >
                  Open To Role
                </label>
                <input
                  id="set-opento"
                  name="openTo"
                  required
                  defaultValue={settings.openTo}
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 text-sm text-primary"
                />
              </div>
              <div>
                <label
                  htmlFor="set-avail"
                  className="block font-mono text-xs text-muted"
                >
                  Availability Window
                </label>
                <input
                  id="set-avail"
                  name="availability"
                  required
                  defaultValue={settings.availability}
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 font-mono text-xs text-primary"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="set-building"
                  className="block font-mono text-xs text-muted"
                >
                  Now Building
                </label>
                <input
                  id="set-building"
                  name="nowBuilding"
                  required
                  defaultValue={settings.nowBuilding}
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 text-sm text-primary"
                />
              </div>
              <div>
                <label
                  htmlFor="set-learning"
                  className="block font-mono text-xs text-muted"
                >
                  Now Learning
                </label>
                <input
                  id="set-learning"
                  name="nowLearning"
                  required
                  defaultValue={settings.nowLearning}
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 text-sm text-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="set-resume-url"
                className="block font-mono text-xs text-muted"
              >
                Resume URL (auto-filled when uploading PDF below)
              </label>
              <input
                key={settings.resumeUrl}
                id="set-resume-url"
                name="resumeUrl"
                required
                defaultValue={settings.resumeUrl}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 font-mono text-xs text-primary"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="set-gh"
                  className="block font-mono text-xs text-muted"
                >
                  GitHub URL
                </label>
                <input
                  id="set-gh"
                  name="github"
                  type="url"
                  required
                  defaultValue={
                    settings.socials.github || SEED_SITE_SETTINGS.socials.github
                  }
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 font-mono text-xs text-primary"
                />
              </div>
              <div>
                <label
                  htmlFor="set-li"
                  className="block font-mono text-xs text-muted"
                >
                  LinkedIn URL
                </label>
                <input
                  id="set-li"
                  name="linkedin"
                  type="url"
                  required
                  defaultValue={
                    settings.socials.linkedin ||
                    SEED_SITE_SETTINGS.socials.linkedin
                  }
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 font-mono text-xs text-primary"
                />
              </div>
              <div>
                <label
                  htmlFor="set-email"
                  className="block font-mono text-xs text-muted"
                >
                  Contact Email
                </label>
                <input
                  id="set-email"
                  name="email"
                  type="email"
                  required
                  defaultValue={
                    settings.socials.email || SEED_SITE_SETTINGS.socials.email
                  }
                  className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 font-mono text-xs text-primary"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex min-h-11 items-center rounded-xl bg-accent-gold px-6 py-2.5 text-sm font-medium text-accent-gold-fg"
              >
                Save Settings
              </button>
            </div>
          </form>
        </section>

        <SettingsUploadControls
          currentResumeUrl={settings.resumeUrl}
          passkeys={passkeys}
        />
      </main>
    </>
  );
}

import {
  deleteMessageAction,
  updateMessageStateAction,
} from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth/guard";
import { db } from "@/lib/db";

export const instant = false;

export default async function AdminInboxPage() {
  const admin = await requireAdmin();
  const messages = await db.message.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <AdminNav username={admin.username} />
      <main id="main-content" className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="font-heading text-2xl font-semibold text-primary">
          Message Inbox ({messages.length})
        </h1>
        <p className="mt-1 text-sm text-muted">
          Contact submissions saved to Neon Postgres before Telegram and email
          dispatch.
        </p>

        {messages.length === 0 ? (
          <div className="mt-6 rounded-xl border border-hud bg-surface p-6 text-sm text-muted">
            No messages yet.
          </div>
        ) : (
          <ul className="mt-6 space-y-4">
            {messages.map((msg) => {
              const isUnread = msg.readAt === null;
              const isReplied = msg.repliedAt !== null;
              const mailtoHref = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(`Re: Message from ${msg.name}`)}`;

              return (
                <li
                  key={msg.id}
                  className={`rounded-2xl border p-5 ${
                    isUnread
                      ? "border-accent-gold/60 bg-surface"
                      : "border-hud bg-surface/80"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                        {isUnread ? (
                          <span className="rounded bg-accent-gold px-2 py-0.5 font-medium text-accent-gold-fg">
                            UNREAD
                          </span>
                        ) : null}
                        {isReplied ? (
                          <span className="rounded border border-accent-blue/50 bg-elevated px-2 py-0.5 text-accent-blue">
                            REPLIED
                          </span>
                        ) : null}
                        <span className="text-primary">{msg.name}</span>
                        <span className="text-muted">&lt;{msg.email}&gt;</span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-muted tabular-nums">
                        {msg.createdAt.toISOString().replace("T", " ").slice(0, 19)} UTC
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={mailtoHref}
                        className="inline-flex min-h-9 items-center rounded-lg bg-accent-gold px-3 py-1.5 font-mono text-xs font-medium text-accent-gold-fg"
                      >
                        Reply by email
                      </a>

                      <form action={updateMessageStateAction}>
                        <input type="hidden" name="id" value={msg.id} />
                        <input
                          type="hidden"
                          name="state"
                          value={isUnread ? "read" : "unread"}
                        />
                        <button
                          type="submit"
                          className="min-h-9 rounded-lg border border-hud bg-elevated px-3 py-1.5 font-mono text-xs text-primary"
                        >
                          {isUnread ? "Mark read" : "Mark unread"}
                        </button>
                      </form>

                      {!isReplied ? (
                        <form action={updateMessageStateAction}>
                          <input type="hidden" name="id" value={msg.id} />
                          <input type="hidden" name="state" value="replied" />
                          <button
                            type="submit"
                            className="min-h-9 rounded-lg border border-hud bg-elevated px-3 py-1.5 font-mono text-xs text-accent-blue"
                          >
                            Mark replied
                          </button>
                        </form>
                      ) : null}

                      <form action={deleteMessageAction}>
                        <input type="hidden" name="id" value={msg.id} />
                        <button
                          type="submit"
                          className="min-h-9 rounded-lg border border-status-error/40 px-3 py-1.5 font-mono text-xs text-status-error"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap rounded-xl border border-hud bg-canvas/70 p-4 text-sm leading-relaxed text-primary">
                    {msg.body}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}

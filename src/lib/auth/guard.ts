import type { AdminUser } from "@prisma/client";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { verifySameOrigin } from "./origin";
import { type AdminSessionUser, getAdminSession } from "./session";

export class AdminAuthError extends Error {
  readonly status: 401 | 403;

  constructor(message: string, status: 401 | 403) {
    super(message);
    this.name = "AdminAuthError";
    this.status = status;
  }
}

async function resolveVerifiedAdmin(
  session: AdminSessionUser | null,
): Promise<AdminUser | null> {
  if (!session) return null;

  const admin = await db.adminUser.findUnique({
    where: { id: session.userId },
  });

  if (
    !admin ||
    admin.setupCompletedAt === null ||
    admin.username !== session.username
  ) {
    return null;
  }

  return admin;
}

/**
 * Guard for Server Components inside `/admin/**` (except login and setup).
 * Redirects unauthenticated or revoked sessions to `/admin/login`.
 */
export async function requireAdmin(): Promise<AdminUser> {
  await connection();
  const session = await getAdminSession();
  const admin = await resolveVerifiedAdmin(session);

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}

/**
 * Guard for every mutating Server Action inside `/admin/**`.
 * Enforces both same-origin CSRF check and verified DB-backed admin session.
 */
export async function requireAdminAction(): Promise<AdminUser> {
  const reqHeaders = await headers();
  if (!verifySameOrigin(reqHeaders)) {
    throw new AdminAuthError("Forbidden: cross-origin mutation rejected", 403);
  }

  const session = await getAdminSession();
  const admin = await resolveVerifiedAdmin(session);
  if (!admin) {
    throw new AdminAuthError("Unauthorized", 401);
  }

  return admin;
}

/**
 * Guard for `/admin/api/**` Route Handlers.
 * Enforces same-origin CSRF check on non-GET/HEAD requests plus verified admin session.
 */
export async function requireAdminApi(request: Request): Promise<AdminUser> {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    if (!verifySameOrigin(request.headers)) {
      throw new AdminAuthError("Forbidden: invalid origin", 403);
    }
  }

  const session = await getAdminSession();
  const admin = await resolveVerifiedAdmin(session);
  if (!admin) {
    throw new AdminAuthError("Unauthorized", 401);
  }

  return admin;
}

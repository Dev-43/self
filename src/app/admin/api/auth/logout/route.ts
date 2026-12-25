import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/auth/origin";
import { clearAdminSessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!verifySameOrigin(request.headers)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden" },
      { status: 403 },
    );
  }

  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}

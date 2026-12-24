import { NextResponse } from "next/server";
import { runGithubSync, verifyCronBearer } from "@/lib/github-sync";

export async function GET(request: Request) {
  const authorized = verifyCronBearer(request.headers.get("authorization"));
  if (!authorized) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const result = await runGithubSync();
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json(
      { ok: false, error: "GitHub sync failed" },
      { status: 500 },
    );
  }
}

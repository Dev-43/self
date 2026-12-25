import { put } from "@vercel/blob";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  sanitizeUploadBasename,
  validateProjectImageUpload,
  validateResumePdfUpload,
} from "@/lib/admin-schemas";
import { AdminAuthError, requireAdminApi } from "@/lib/auth/guard";
import { CACHE_TAGS } from "@/lib/content";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    await requireAdminApi(request);
  } catch (error) {
    const status = error instanceof AdminAuthError ? error.status : 401;
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status },
    );
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { ok: false, error: "BLOB_READ_WRITE_TOKEN is not configured." },
      { status: 500 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid multipart form data." },
      { status: 400 },
    );
  }

  const kind = formData.get("kind");
  const file = formData.get("file");

  if (
    (kind !== "resume" && kind !== "image") ||
    !(file instanceof File)
  ) {
    return NextResponse.json(
      { ok: false, error: "Expected kind (resume|image) and file." },
      { status: 400 },
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const headerSlice = buffer.subarray(0, 16);

  if (kind === "resume") {
    const check = validateResumePdfUpload(
      { type: file.type, size: buffer.byteLength, name: file.name },
      headerSlice,
    );
    if (!check.ok) {
      return NextResponse.json(
        { ok: false, error: check.error },
        { status: 400 },
      );
    }

    const blob = await put("resume/devesh-dolas-resume.pdf", File.prototype.slice.call(file), {
      access: "public",
      addRandomSuffix: true,
      contentType: "application/pdf",
    });

    const now = new Date();
    await db.siteSettings.updateMany({
      where: { id: "singleton" },
      data: {
        resumeUrl: blob.url,
        resumeUpdatedAt: now,
      },
    });
    revalidateTag(CACHE_TAGS.settings, "max");

    return NextResponse.json({
      ok: true,
      url: blob.url,
      updatedAt: now.toISOString(),
    });
  }

  // kind === "image"
  const imgCheck = validateProjectImageUpload(
    { type: file.type, size: buffer.byteLength, name: file.name },
    headerSlice,
  );
  if (!imgCheck.ok) {
    return NextResponse.json(
      { ok: false, error: imgCheck.error },
      { status: 400 },
    );
  }

  const safeBase = sanitizeUploadBasename(file.name).replace(/\.[a-z0-9]+$/i, "");
  const blob = await put(
    `projects/${safeBase}.${imgCheck.ext}`,
    File.prototype.slice.call(file),
    {
      access: "public",
      addRandomSuffix: true,
      contentType: file.type,
    },
  );

  return NextResponse.json({ ok: true, url: blob.url });
}

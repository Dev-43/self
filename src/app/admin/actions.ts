"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  hackathonFormSchema,
  parseOptionalTraceJson,
  parseOptionalVersionsJson,
  projectFormSchema,
  reorderProjectsSchema,
  siteSettingsFormSchema,
  skillFormSchema,
  splitCsvList,
  timelineFormSchema,
  writeupFormSchema,
} from "@/lib/admin-schemas";
import { requireAdminAction } from "@/lib/auth/guard";
import { CACHE_TAGS } from "@/lib/content";
import { db } from "@/lib/db";
import { runGithubSync } from "@/lib/github-sync";
import { resolveSafeUrl } from "@/lib/urls";

const idSchema = z.string().trim().min(1).max(120);

function cleanOptionalUrl(
  raw: string | undefined,
  allowRelative = false,
): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("[BLANK")) return trimmed;
  return resolveSafeUrl(trimmed, { allowRelative })?.href ?? null;
}

function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function triggerGithubSyncAction(): Promise<void> {
  await requireAdminAction();
  await runGithubSync();
  revalidatePath("/admin", "layout");
}

export async function toggleRepoHiddenAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const repoId = idSchema.parse(getString(formData, "repoId"));
  const hidden = getString(formData, "hidden") === "true";

  await db.githubRepo.update({
    where: { id: repoId },
    data: { hidden },
  });

  revalidateTag(CACHE_TAGS.github, "max");
  revalidatePath("/admin/repos");
}

export async function promoteRepoAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const repoId = idSchema.parse(getString(formData, "repoId"));

  const repo = await db.githubRepo.findUnique({ where: { id: repoId } });
  if (!repo) {
    throw new Error("Repository not found");
  }

  const baseSlug =
    repo.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "project";

  const existing = await db.project.findUnique({ where: { slug: baseSlug } });
  const project =
    existing ??
    (await db.project.create({
      data: {
        slug: baseSlug,
        title: repo.name,
        tier: "mission",
        status: "Prototype",
        startDate: new Date(repo.createdAt).getUTCFullYear().toString(),
        tags: repo.language ? [repo.language.toLowerCase()] : [],
        summary:
          repo.description ??
          "[BLANK: add one-line honest summary before publishing]",
        stack: repo.language ? [repo.language] : [],
        sourceUrl: repo.url,
        githubRepo: `${process.env.GITHUB_USERNAME ?? "Dev-43"}/${repo.name}`,
        images: [],
        sortWeight: 50,
        published: false,
      },
    }));

  await db.githubRepo.update({
    where: { id: repo.id },
    data: {
      promotedProjectId: project.id,
      hidden: false,
    },
  });

  revalidateTag(CACHE_TAGS.github, "max");
  revalidateTag(CACHE_TAGS.projects, "max");
  redirect(`/admin/projects?edit=${encodeURIComponent(project.slug)}`);
}

export async function saveProjectAction(formData: FormData): Promise<void> {
  await requireAdminAction();

  const parsed = projectFormSchema.parse({
    id: getString(formData, "id") || undefined,
    slug: getString(formData, "slug"),
    title: getString(formData, "title"),
    tier: getString(formData, "tier"),
    status: getString(formData, "status"),
    startDate: getString(formData, "startDate"),
    endDate: getString(formData, "endDate") || undefined,
    tagsCsv: getString(formData, "tagsCsv"),
    summary: getString(formData, "summary"),
    problem: getString(formData, "problem") || undefined,
    approach: getString(formData, "approach") || undefined,
    result: getString(formData, "result") || undefined,
    stackCsv: getString(formData, "stackCsv"),
    sourceUrl: getString(formData, "sourceUrl") || undefined,
    liveUrl: getString(formData, "liveUrl") || undefined,
    demoUrl: getString(formData, "demoUrl") || undefined,
    metric: getString(formData, "metric") || undefined,
    versionsJson: getString(formData, "versionsJson") || undefined,
    traceJson: getString(formData, "traceJson") || undefined,
    dossierMd: getString(formData, "dossierMd") || undefined,
    imagesCsv: getString(formData, "imagesCsv") || undefined,
    githubRepo: getString(formData, "githubRepo") || undefined,
    sortWeight: getString(formData, "sortWeight") || "0",
    published: formData.get("published") === "on",
  });

  const versions = parseOptionalVersionsJson(parsed.versionsJson);
  const trace = parseOptionalTraceJson(parsed.traceJson);
  const safeImages = splitCsvList(parsed.imagesCsv)
    .map((url) => cleanOptionalUrl(url, true))
    .filter((url): url is string => Boolean(url && !url.startsWith("[BLANK")));

  const payload = {
    slug: parsed.slug,
    title: parsed.title,
    tier: parsed.tier,
    status: parsed.status,
    startDate: parsed.startDate,
    endDate: parsed.endDate || null,
    tags: splitCsvList(parsed.tagsCsv),
    summary: parsed.summary,
    problem: parsed.problem || null,
    approach: parsed.approach || null,
    result: parsed.result || null,
    stack: splitCsvList(parsed.stackCsv),
    sourceUrl: cleanOptionalUrl(parsed.sourceUrl),
    liveUrl: cleanOptionalUrl(parsed.liveUrl),
    demoUrl: cleanOptionalUrl(parsed.demoUrl),
    metric: parsed.metric || null,
    versions: versions ?? Prisma.DbNull,
    trace: trace ? (trace as Prisma.InputJsonValue) : Prisma.DbNull,
    dossierMd: parsed.dossierMd?.trim() || null,
    images: safeImages,
    githubRepo: parsed.githubRepo || null,
    sortWeight: parsed.sortWeight,
    published: parsed.published,
  };

  if (parsed.id) {
    await db.project.update({
      where: { id: parsed.id },
      data: payload,
    });
  } else {
    await db.project.create({ data: payload });
  }

  revalidateTag(CACHE_TAGS.projects, "max");
  revalidatePath("/admin/projects");
  redirect("/admin/projects");
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const id = idSchema.parse(getString(formData, "id"));

  await db.githubRepo.updateMany({
    where: { promotedProjectId: id },
    data: { promotedProjectId: null },
  });
  await db.project.delete({ where: { id } });

  revalidateTag(CACHE_TAGS.projects, "max");
  revalidateTag(CACHE_TAGS.github, "max");
  revalidatePath("/admin/projects");
}

export async function reorderProjectsAction(
  orderedIds: string[],
): Promise<{ ok: true }> {
  await requireAdminAction();
  const { orderedIds: validIds } = reorderProjectsSchema.parse({ orderedIds });

  const total = validIds.length;
  await db.$transaction(
    validIds.map((id, index) =>
      db.project.update({
        where: { id },
        data: { sortWeight: (total - index) * 10 },
      }),
    ),
  );

  revalidateTag(CACHE_TAGS.projects, "max");
  revalidatePath("/admin/projects");
  return { ok: true };
}

export async function saveHackathonAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const parsed = hackathonFormSchema.parse({
    id: getString(formData, "id") || undefined,
    event: getString(formData, "event"),
    organiser: getString(formData, "organiser"),
    date: getString(formData, "date"),
    projectId: getString(formData, "projectId") || undefined,
    result: getString(formData, "result"),
    crewCsv: getString(formData, "crewCsv"),
    proofUrl: getString(formData, "proofUrl") || undefined,
    published: formData.get("published") === "on",
  });

  const payload = {
    event: parsed.event,
    organiser: parsed.organiser,
    date: parsed.date,
    projectId: parsed.projectId || null,
    result: parsed.result,
    crew: splitCsvList(parsed.crewCsv),
    proofUrl: cleanOptionalUrl(parsed.proofUrl),
    published: parsed.published,
  };

  if (parsed.id) {
    await db.hackathon.update({ where: { id: parsed.id }, data: payload });
  } else {
    await db.hackathon.create({ data: payload });
  }

  revalidateTag(CACHE_TAGS.hackathons, "max");
  revalidatePath("/admin/content");
}

export async function deleteHackathonAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const id = idSchema.parse(getString(formData, "id"));
  await db.hackathon.delete({ where: { id } });
  revalidateTag(CACHE_TAGS.hackathons, "max");
  revalidatePath("/admin/content");
}

export async function saveTimelineAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const parsed = timelineFormSchema.parse({
    id: getString(formData, "id") || undefined,
    date: getString(formData, "date"),
    title: getString(formData, "title"),
    kind: getString(formData, "kind"),
    body: getString(formData, "body") || undefined,
    published: formData.get("published") === "on",
  });

  const payload = {
    date: parsed.date,
    title: parsed.title,
    kind: parsed.kind,
    body: parsed.body || null,
    published: parsed.published,
  };

  if (parsed.id) {
    await db.timelineItem.update({ where: { id: parsed.id }, data: payload });
  } else {
    await db.timelineItem.create({ data: payload });
  }

  revalidateTag(CACHE_TAGS.timeline, "max");
  revalidatePath("/admin/content");
}

export async function deleteTimelineAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const id = idSchema.parse(getString(formData, "id"));
  await db.timelineItem.delete({ where: { id } });
  revalidateTag(CACHE_TAGS.timeline, "max");
  revalidatePath("/admin/content");
}

export async function saveSkillAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const parsed = skillFormSchema.parse({
    id: getString(formData, "id") || undefined,
    name: getString(formData, "name"),
    group: getString(formData, "group"),
    projectIdsCsv: getString(formData, "projectIdsCsv"),
  });

  const payload = {
    name: parsed.name,
    group: parsed.group,
    projectIds: splitCsvList(parsed.projectIdsCsv),
  };

  if (parsed.id) {
    await db.skill.update({ where: { id: parsed.id }, data: payload });
  } else {
    await db.skill.upsert({
      where: { name: parsed.name },
      update: payload,
      create: payload,
    });
  }

  revalidateTag(CACHE_TAGS.skills, "max");
  revalidatePath("/admin/content");
}

export async function deleteSkillAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const id = idSchema.parse(getString(formData, "id"));
  await db.skill.delete({ where: { id } });
  revalidateTag(CACHE_TAGS.skills, "max");
  revalidatePath("/admin/content");
}

export async function saveWriteupAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const parsed = writeupFormSchema.parse({
    id: getString(formData, "id") || undefined,
    slug: getString(formData, "slug"),
    title: getString(formData, "title"),
    bodyMd: getString(formData, "bodyMd"),
    order: getString(formData, "order") || "0",
    published: formData.get("published") === "on",
  });

  const payload = {
    slug: parsed.slug,
    title: parsed.title,
    bodyMd: parsed.bodyMd,
    order: parsed.order,
    published: parsed.published,
  };

  if (parsed.id) {
    await db.writeup.update({ where: { id: parsed.id }, data: payload });
  } else {
    await db.writeup.create({ data: payload });
  }

  revalidateTag(CACHE_TAGS.writeups, "max");
  revalidatePath("/admin/content");
}

export async function deleteWriteupAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const id = idSchema.parse(getString(formData, "id"));
  await db.writeup.delete({ where: { id } });
  revalidateTag(CACHE_TAGS.writeups, "max");
  revalidatePath("/admin/content");
}

export async function saveSettingsAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const parsed = siteSettingsFormSchema.parse({
    name: getString(formData, "name"),
    classLine: getString(formData, "classLine"),
    valueLine: getString(formData, "valueLine"),
    location: getString(formData, "location"),
    openTo: getString(formData, "openTo"),
    availability: getString(formData, "availability"),
    nowBuilding: getString(formData, "nowBuilding"),
    nowLearning: getString(formData, "nowLearning"),
    resumeUrl: getString(formData, "resumeUrl"),
    github: getString(formData, "github"),
    linkedin: getString(formData, "linkedin"),
    email: getString(formData, "email"),
  });

  const safeResume =
    cleanOptionalUrl(parsed.resumeUrl, true) ?? "[BLANK: resume PDF URL]";
  const existing = await db.siteSettings.findUnique({
    where: { id: "singleton" },
    select: { resumeUrl: true, resumeUpdatedAt: true },
  });
  const resumeUpdatedAt = safeResume.startsWith("[BLANK")
    ? null
    : existing?.resumeUrl === safeResume
      ? existing.resumeUpdatedAt
      : new Date();

  const data = {
    name: parsed.name,
    classLine: parsed.classLine,
    valueLine: parsed.valueLine,
    location: parsed.location,
    openTo: parsed.openTo,
    availability: parsed.availability,
    nowBuilding: parsed.nowBuilding,
    nowLearning: parsed.nowLearning,
    resumeUrl: safeResume,
    resumeUpdatedAt,
    socials: {
      github: parsed.github,
      linkedin: parsed.linkedin,
      email: parsed.email,
    },
  };

  await db.siteSettings.upsert({
    where: { id: "singleton" },
    update: data,
    create: { id: "singleton", ...data },
  });

  revalidateTag(CACHE_TAGS.settings, "max");
  revalidatePath("/admin/settings");
}

export async function updateMessageStateAction(
  formData: FormData,
): Promise<void> {
  await requireAdminAction();
  const id = idSchema.parse(getString(formData, "id"));
  const state = z
    .enum(["read", "unread", "replied"])
    .parse(getString(formData, "state"));

  const now = new Date();
  await db.message.update({
    where: { id },
    data:
      state === "unread"
        ? { readAt: null }
        : state === "read"
          ? { readAt: now }
          : { readAt: now, repliedAt: now },
  });

  revalidatePath("/admin/inbox");
  revalidatePath("/admin");
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  await requireAdminAction();
  const id = idSchema.parse(getString(formData, "id"));
  await db.message.delete({ where: { id } });
  revalidatePath("/admin/inbox");
  revalidatePath("/admin");
}

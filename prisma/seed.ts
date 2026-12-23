import { Prisma, PrismaClient } from "@prisma/client";
import {
  SEED_GITHUB_SNAPSHOT,
  SEED_HACKATHONS,
  SEED_PROJECTS,
  SEED_SITE_SETTINGS,
  SEED_SKILLS,
  SEED_TIMELINE,
  SEED_WRITEUPS,
} from "../src/data/seed.ts";

const prisma = new PrismaClient();

async function main() {
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {
      name: SEED_SITE_SETTINGS.name,
      classLine: SEED_SITE_SETTINGS.classLine,
      valueLine: SEED_SITE_SETTINGS.valueLine,
      location: SEED_SITE_SETTINGS.location,
      openTo: SEED_SITE_SETTINGS.openTo,
      availability: SEED_SITE_SETTINGS.availability,
      nowBuilding: SEED_SITE_SETTINGS.nowBuilding,
      nowLearning: SEED_SITE_SETTINGS.nowLearning,
      resumeUrl: SEED_SITE_SETTINGS.resumeUrl,
      resumeUpdatedAt: SEED_SITE_SETTINGS.resumeUpdatedAt
        ? new Date(SEED_SITE_SETTINGS.resumeUpdatedAt)
        : null,
      socials: SEED_SITE_SETTINGS.socials,
    },
    create: {
      id: "singleton",
      name: SEED_SITE_SETTINGS.name,
      classLine: SEED_SITE_SETTINGS.classLine,
      valueLine: SEED_SITE_SETTINGS.valueLine,
      location: SEED_SITE_SETTINGS.location,
      openTo: SEED_SITE_SETTINGS.openTo,
      availability: SEED_SITE_SETTINGS.availability,
      nowBuilding: SEED_SITE_SETTINGS.nowBuilding,
      nowLearning: SEED_SITE_SETTINGS.nowLearning,
      resumeUrl: SEED_SITE_SETTINGS.resumeUrl,
      resumeUpdatedAt: SEED_SITE_SETTINGS.resumeUpdatedAt
        ? new Date(SEED_SITE_SETTINGS.resumeUpdatedAt)
        : null,
      socials: SEED_SITE_SETTINGS.socials,
    },
  });

  for (const project of SEED_PROJECTS) {
    const payload = {
      slug: project.slug,
      title: project.title,
      tier: project.tier,
      status: project.status,
      startDate: project.startDate,
      endDate: project.endDate,
      tags: project.tags,
      summary: project.summary,
      problem: project.problem,
      approach: project.approach,
      result: project.result,
      stack: project.stack,
      sourceUrl: project.sourceUrl,
      liveUrl: project.liveUrl,
      demoUrl: project.demoUrl,
      metric: project.metric,
      versions: project.versions ?? Prisma.DbNull,
      trace: project.trace
        ? (project.trace as Prisma.InputJsonValue)
        : Prisma.DbNull,
      dossierMd: project.dossierMd,
      images: project.images,
      githubRepo: project.githubRepo,
      sortWeight: project.sortWeight,
      published: project.published,
    };

    await prisma.project.upsert({
      where: { slug: project.slug },
      update: payload,
      create: {
        id: project.id,
        ...payload,
      },
    });
  }

  for (const hackathon of SEED_HACKATHONS) {
    const payload = {
      event: hackathon.event,
      organiser: hackathon.organiser,
      date: hackathon.date,
      projectId: hackathon.projectId,
      result: hackathon.result,
      crew: hackathon.crew,
      proofUrl: hackathon.proofUrl,
      published: hackathon.published,
    };

    await prisma.hackathon.upsert({
      where: { id: hackathon.id },
      update: payload,
      create: {
        id: hackathon.id,
        ...payload,
      },
    });
  }

  for (const item of SEED_TIMELINE) {
    const payload = {
      date: item.date,
      title: item.title,
      kind: item.kind,
      body: item.body,
      published: item.published,
    };

    await prisma.timelineItem.upsert({
      where: { id: item.id },
      update: payload,
      create: {
        id: item.id,
        ...payload,
      },
    });
  }

  for (const skill of SEED_SKILLS) {
    await prisma.skill.upsert({
      where: { name: skill.name },
      update: {
        group: skill.group,
        projectIds: skill.projectIds,
      },
      create: {
        id: skill.id,
        name: skill.name,
        group: skill.group,
        projectIds: skill.projectIds,
      },
    });
  }

  for (const writeup of SEED_WRITEUPS) {
    await prisma.writeup.upsert({
      where: { slug: writeup.slug },
      update: {
        title: writeup.title,
        bodyMd: writeup.bodyMd,
        published: writeup.published,
        order: writeup.order,
      },
      create: {
        id: writeup.id,
        slug: writeup.slug,
        title: writeup.title,
        bodyMd: writeup.bodyMd,
        published: writeup.published,
        order: writeup.order,
      },
    });
  }

  await prisma.githubSnapshot.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      contributions: SEED_GITHUB_SNAPSHOT.contributions,
      totalYear: SEED_GITHUB_SNAPSHOT.totalYear,
      streak: SEED_GITHUB_SNAPSHOT.streak,
      fetchedAt: new Date(SEED_GITHUB_SNAPSHOT.fetchedAt),
    },
  });

  await prisma.adminUser.upsert({
    where: { username: "devesh" },
    update: {},
    create: {
      username: "devesh",
      backupCodeHashes: [],
      passkeys: [],
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Prisma seed failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  });

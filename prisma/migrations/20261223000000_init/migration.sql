-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ProjectTier" AS ENUM ('flagship', 'mission', 'training');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('Shipped', 'Live', 'Prototype', 'HackathonEntry', 'InProgress', 'Learning', 'Paused');

-- CreateEnum
CREATE TYPE "TimelineKind" AS ENUM ('education', 'leadership', 'milestone');

-- CreateEnum
CREATE TYPE "SkillGroup" AS ENUM ('Languages', 'AI', 'Backend', 'Frontend', 'Security');

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "totpSecretEnc" TEXT,
    "lastTotpStep" INTEGER,
    "backupCodeHashes" TEXT[],
    "passkeys" JSONB NOT NULL DEFAULT '[]',
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMP(3),
    "setupCompletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "tier" "ProjectTier" NOT NULL,
    "status" "ProjectStatus" NOT NULL,
    "startDate" TEXT NOT NULL,
    "endDate" TEXT,
    "tags" TEXT[],
    "summary" TEXT NOT NULL,
    "problem" TEXT,
    "approach" TEXT,
    "result" TEXT,
    "stack" TEXT[],
    "sourceUrl" TEXT,
    "liveUrl" TEXT,
    "demoUrl" TEXT,
    "metric" TEXT,
    "versions" JSONB,
    "trace" JSONB,
    "dossierMd" TEXT,
    "images" TEXT[],
    "githubRepo" TEXT,
    "sortWeight" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Hackathon" (
    "id" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "organiser" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "projectId" TEXT,
    "result" TEXT NOT NULL,
    "crew" TEXT[],
    "proofUrl" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Hackathon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TimelineItem" (
    "id" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "kind" "TimelineKind" NOT NULL,
    "body" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "TimelineItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "group" "SkillGroup" NOT NULL,
    "projectIds" TEXT[],

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Writeup" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "bodyMd" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Writeup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "name" TEXT NOT NULL,
    "classLine" TEXT NOT NULL,
    "valueLine" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "openTo" TEXT NOT NULL,
    "availability" TEXT NOT NULL,
    "nowBuilding" TEXT NOT NULL,
    "nowLearning" TEXT NOT NULL,
    "resumeUrl" TEXT NOT NULL,
    "resumeUpdatedAt" TIMESTAMP(3),
    "socials" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GithubRepo" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "language" TEXT,
    "stars" INTEGER NOT NULL DEFAULT 0,
    "pushedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "url" TEXT NOT NULL,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "promotedProjectId" TEXT,

    CONSTRAINT "GithubRepo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GithubSnapshot" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "contributions" JSONB NOT NULL,
    "totalYear" INTEGER NOT NULL,
    "streak" INTEGER NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GithubSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),
    "repliedAt" TIMESTAMP(3),
    "delivered" JSONB NOT NULL,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyncLog" (
    "id" TEXT NOT NULL,
    "ranAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ok" BOOLEAN NOT NULL,
    "note" TEXT,

    CONSTRAINT "SyncLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "windowStart" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_username_key" ON "AdminUser"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_name_key" ON "Skill"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Writeup_slug_key" ON "Writeup"("slug");


# BUILD_PLAN.md: Agent Execution Plan (Final)

> **For any AI coding agent starting in a new session.** This file is the single source of truth for building the portfolio. Design lore and prose live in `portfolio_build (1).md` (`PORTFOLIO_BUILD.md` is an older draft—ignore it). Where this file differs from `portfolio_build (1).md`, **this file wins**.
>
> **How to start / resume in a fresh chat:**
> 1. Read this file completely, check local `AUDIT_REPORT.md` and `CODEBASE_GUIDE.md` (if present in the workspace root), then run `git log -n 10 --oneline` to see the last completed `T<id>` commit.
> 2. If no commits exist yet, start at **T0.1**. Otherwise continue from the next uncompleted task.
> 3. Follow §0 rules strictly, and stop at every 🛑 checkpoint.
>
> **Owner:** Devesh Dolas · `deveshdolas9@gmail.com` · `github.com/Dev-43` · `linkedin.com/in/devesh-dolas4353` · Pune, India (IST)
> **Local source files:** Resume at `D:\Inter\Devesh_Dolas_Resume_v3.docx` · Reusable auth code at `D:\DSA-Tracker\lib\auth\*` & `D:\DSA-Tracker\middleware.ts` · Reference recordings at `D:\DEVESH\Portfolio\References\*.mp4` (and future cat images at `References\cat\`).

---

## 0. Rules for the agent (read first)

1. Do **one task at a time**, in order. After each task: `npm run build`, `npx tsc --noEmit`, `npm run lint`, and `npm test` (once tests exist) must pass. Commit with message `T<id>: <title>`.
2. **Stop and ask** the owner at every 🛑 checkpoint. Do not continue past a checkpoint without approval.
3. Never invent facts, metrics, dates or results. Use `[BLANK: ...]` placeholders. Source of truth for facts: `D:\Inter\Devesh_Dolas_Resume_v3.docx` + owner answers.
4. No copyrighted assets (no anime, Marvel or Disney art, logos or quotes). All art is original.
5. **Never commit secrets.** All keys go in `.env.local` (gitignored) and Vercel env vars. Keep `.env.example` updated with names only.
6. Before installing any package, check it is on the approved list (§3). Anything else needs owner approval.
7. Every animation must have a `prefers-reduced-motion` fallback **and** a Recruiter View fallback.
8. Mobile-first. Verify at 390px and 1440px widths.
9. Skills to load (Antigravity): `ponytail`, `rtk`, `mandatory-secure-web-skills`, `scan_dependencies` (always). Add `hallmark` + `make-interfaces-feel-better` (UI), `fixing-motion-performance` (motion), `fixing-accessibility`, `fixing-metadata`, `run-security-scanner` (verify), and for the final Familiar phase: `blender-modeling` + `blender-animation` (via `mcp-for-blender`) + `threejs-fundamentals` + `threejs-animation`.

---

## 1. Final product summary

A dark "tactical HUD" portfolio themed as *"Reincarnated as an Agent Engineer"*. It has a **Recruiter View** (plain layout, no lore), a **Signal** section with GitHub contributions, an **owner-only `/admin`** (passkey + TOTP) for editing content, a **contact form** that delivers to Telegram + email + the admin inbox, and—built last as the final milestone—a **site-wide interactive 3D cat familiar** with its own persona across every public section.

### Public sections (in page order)
| # | Themed / plain label | Data source |
|---|---|---|
| 1 | Status Window / **Hero** | `site_settings` |
| 2 | TL;DR card (Recruiter View only) | `site_settings` |
| 3 | The Initiative / **Flagship Projects** | `projects` where tier = flagship |
| 4 | Training Grounds / **All Projects** (Missions merged in, filter tabs) | `projects` |
| 5 | Signal / **GitHub Activity** (bento) | `github_snapshot` |
| 6 | Bounty Board / **Hackathons** | `hackathons` |
| 7 | Arcs / **Timeline** (includes Leadership) | `timeline_items` + projects + hackathons |
| 8 | Status Window / **Skills** | `skills` linked to projects |
| 9 | How I Think / **Write-ups** | `writeups` |
| 10 | Currently Building | `site_settings` |
| 11 | Send a Message / **Contact** | → `messages` |
| 12 | Footer | `site_settings` |

Routes: `/`, `/projects/[slug]` (dossier), `/uses`, `/admin/*` (private), `/api/*`.

---

## 2. Architecture & Locked Visual System

### Locked color tokens (WCAG AA ≥ 4.5:1 in both themes)
| Token | Dark (default) | Light (archival paper) | Usage |
|---|---|---|---|
| `--bg-canvas` | `#0B1120` | `#F6F4EF` | Main page background |
| `--bg-surface` | `#111A2E` | `#FFFFFF` | Cards, dossiers, status panels |
| `--bg-elevated` | `#17223B` | `#EFECE4` | Hover states, strips, code blocks |
| `--border-hud` | `#1E293B` | `#D6D1C4` | 1px HUD hairline borders |
| `--text-primary` | `#E6EDF3` | `#0F172A` | Headings & primary copy |
| `--text-muted` | `#94A3B8` | `#475569` | Subtitles, metadata, timestamps |
| `--accent-gold` | `#EAB308` | `#B45309` | Active missions, verified states, primary CTA |
| `--accent-blue` | `#38BDF8` | `#0284C7` | Links, web-lines, focus rings |
| `--status-error` | `#F87171` | `#DC2626` | Hero loop failure & form validation only |

### Locked typography (`next/font/google`)
- **Headings:** `Newsreader` (500, 600, 700) · **Body UI:** `Plus Jakarta Sans` (400, 500, 600) · **HUD / Labels:** `JetBrains Mono` (400, 500) · **Aside (max 1/section, hidden in Recruiter View):** `Caveat` (500).
- **Plain-label rule:** Every themed heading carries its plain-English subtitle (e.g. *The Initiative / Flagship Projects*). Recruiter View (`data-view="recruiter"`) uses the exact same component tree, hides decorative layers, and shows plain headings only.

### System architecture
```mermaid
flowchart LR
  V["Visitor"] --> N["Next.js on Vercel (static + ISR)"]
  N -->|"Prisma (server only)"| DB[("Neon Postgres")]
  CR["Vercel Cron daily 03:00 IST"] --> SY["/api/cron/github-sync"]
  SY -->|"GraphQL + GITHUB_TOKEN"| GH["GitHub API"]
  SY --> DB
  AD["/admin (passkey/TOTP)"] -->|"server actions + revalidateTag"| DB
  CF["Contact form"] --> API["/api/contact"]
  API --> DB
  API --> TG["Telegram Bot"]
  API --> EM["Resend email"]
  ST[("Vercel Blob: resume, images")] --> N
```

- **Database & storage (locked):** **Neon Postgres (Free)** via Prisma + **Vercel Blob (Free)** for resume PDF and project images. Neon scales to zero when idle and auto-wakes on any query (no 7-day inactivity pause).
- **Server-only DB access:** All queries run through Prisma on the server with `DATABASE_URL`. No client-side DB keys.
- **Freshness & fallback:** Public pages use `unstable_cache` with tags (`projects`, `settings`, `github`, …). Admin saves and the daily cron call `revalidateTag`. If Neon is ever unreachable, `src/lib/content.ts` falls back to `src/data/seed.ts` (§T0.6, §T3.4), so public pages never break.

---

## 3. Approved dependencies

`next@latest` (App Router), `react`, `typescript`, `tailwindcss`, `motion`, `@prisma/client` + `prisma`, `@vercel/blob`, `@simplewebauthn/server` + `@simplewebauthn/browser`, `otplib`, `qrcode`, `resend`, `zod`, `cmdk`, `three` + `@react-three/fiber` + `@react-three/drei`, `next-mdx-remote` (render admin Markdown, server-side, sanitized), `mermaid` (dossier route only, dynamic import), `@vercel/analytics`, `vitest`.

---

## 4. Environment variables (`.env.example`)

```
DATABASE_URL=            # Neon pooled connection string (-pooler)
DIRECT_URL=              # Neon direct connection string (migrations)
BLOB_READ_WRITE_TOKEN=   # Vercel Blob token (server only, resume & images)
AUTH_SECRET=             # 32+ random bytes, session HMAC
TOTP_ENCRYPTION_KEY=     # 64 hex chars, AES-256-GCM
ADMIN_SETUP_TOKEN=       # one-time enrolment link secret
WEBAUTHN_RP_ID=          # localhost / yourdomain.dev
WEBAUTHN_ORIGIN=         # http://localhost:3000 / https://yourdomain.dev
GITHUB_TOKEN=            # fine-grained, read-only, public repos
GITHUB_USERNAME=Dev-43
CRON_SECRET=             # Vercel cron auth header
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
RESEND_API_KEY=
CONTACT_TO_EMAIL=deveshdolas9@gmail.com
NEXT_PUBLIC_SITE_URL=
```

---

## 5. Data model (Prisma)

| Model | Key fields |
|---|---|
| `AdminUser` | id, username, totpSecretEnc, backupCodeHashes[], passkeys Json, failedAttempts, lockedUntil, setupCompletedAt |
| `Project` | id, slug (unique), title, tier (flagship/mission/training), status (Shipped/Live/Prototype/HackathonEntry/InProgress/Learning/Paused), startDate, endDate?, tags[], summary, problem?, approach?, result?, stack[], sourceUrl?, liveUrl?, demoUrl?, metric?, versions Json?, dossierMd?, images[], githubRepo?, sortWeight, published |
| `Hackathon` | id, event, organiser, date, projectId?, result, crew[], proofUrl?, published |
| `TimelineItem` | id, date, title, kind (education/leadership/milestone), body?, published |
| `Skill` | id, name, group (Languages/AI/Backend/Frontend/Security), projectIds[] |
| `Writeup` | id, slug, title, bodyMd, published, order |
| `SiteSettings` | singleton: name, classLine, valueLine, location, openTo, availability, nowBuilding, nowLearning, resumeUrl, resumeUpdatedAt, socials Json |
| `GithubRepo` | id (GitHub node id), name, description, language, stars, pushedAt, createdAt, url, hidden, promotedProjectId? |
| `GithubSnapshot` | singleton: contributions Json (days[]), totalYear, streak, fetchedAt |
| `Message` | id, name, email, body, ipHash, createdAt, readAt?, repliedAt?, delivered Json |
| `SyncLog` | id, ranAt, ok, note |
| `RateLimit` | key, count, windowStart |

---

## 6. Tasks

### Phase 0: Foundation (✅ Completed)
- [x] **T0.1 Scaffold.** `create-next-app` (TS, Tailwind, App Router, `src/`, ESLint). Add `.env.example`, `.gitignore` (includes `.env*.local`), Vitest config, `npm test` script. *Done:* the blank page builds.
- [x] **T0.2 Design tokens.** CSS variables in `globals.css` for dark (default) and light, using the exact hex values in spec §3. Tailwind theme reads the variables. `[data-view="recruiter"]` overrides. *Done:* a token preview passes AA contrast (check with a contrast tool).
- [x] **T0.3 Fonts.** `next/font/google`: Newsreader (500/600/700), Plus Jakarta Sans (400/500/600), JetBrains Mono (400/500), Caveat (500). Exposed as CSS variables.
- [x] **T0.4 Layout shell.** Floating **pill nav** (maazx style) with plain labels, theme toggle, Recruiter View toggle. Desktop **scroll-spy indicator lines** (Brittany style). Floating **social dock**. Top **tick-ruler scroll progress** (rauno style, hidden in Recruiter View). Skip-to-content link. Theme and view stored in `localStorage`, applied before paint with an inline script (no flash).
- [x] **T0.5 Prisma + Neon.** Schema from §5 (with `directUrl = env("DIRECT_URL")`), first migration, `src/lib/db.ts` singleton. Seed script `prisma/seed.ts` loads data from the resume (§7). *Done:* `npx prisma db seed` works.
- [x] **T0.6 Data access layer.** `src/lib/content.ts`: cached getters with tags. On a DB error, fall back to `src/data/seed.ts` (same data the seed uses). Unit-test the fallback.
- [x] 🛑 **Checkpoint A:** owner reviews the shell on mobile and desktop.

### Phase 1: Hero (✅ Completed)
- [x] **T1.1 Static Status Window.** Name, class line, value line. Pills: 📍 Pune · live IST clock (client island, `Asia/Kolkata`) · Resume · open-to badge (maazx style). CTAs: See projects / Resume / Contact. Subtle diagonal ambient spotlight + static SVG HUD grid with `×` markers (Bruno-style, static, hidden on mobile).
- [x] **T1.2 Return-by-Checkpoint loop.** SVG + Motion state machine with 5 nodes: Plan → Tool Call → Failure ✗ (`--status-error`) → Rewind ↺ → Retry → Verified ✓ (gold glow, 2.5s hold, loop). Exposes a tiny event bus (`fail`, `rewind`, `verified`) for the Phase 10 Familiar to subscribe to later. Reduced motion or Recruiter View shows the static Verified diagram.
- [x] **T1.3 TL;DR card.** Visible only in Recruiter View: role, availability, flagships, top stack, resume button.

### Phase 2: Projects (✅ Completed)
- [x] **T2.1 Project card + status badge** components (badge legend tooltip, GitHub-icon fallback when a project has no thumbnail, Brittany-style sibling-card dim on hover).
- [x] **T2.2 The Initiative.** Flagship roster (owner-chosen in admin). SVG web-lines between cards (Motion `pathLength`, drawn on scroll). Gold border beam on hover or focus only. Hidden in Recruiter View.
- [x] **T2.3 Dossier `/projects/[slug]`.** `generateStaticParams` + ISR. Sections in order: Mission, Threat, Approach, Architecture (Mermaid, dynamic import), Suit upgrades, Outcome (metric + demo video), Stack, Links, What's next. Markdown rendered server-side with raw HTML disabled.
- [x] **T2.4 Agent trace replay.** Reuses the T1.2 node renderer and plays a per-project `trace` JSON (steps: plan, tool, fail, rewind, verified). Optional per project.
- [x] **T2.5 Training Grounds.** One grid with segmented tabs (All / Agents / Full-stack / Security / Hackathon), year and status filters, instant search, sort (strength / newest). The filter logic lives in `src/lib/filter.ts` **with unit tests**.
- [x] **T2.6 Per-project OG image** via `next/og`.

### Phase 3: Signal (GitHub) (✅ Completed)
- [x] **T3.1 `src/lib/github.ts`.** One GraphQL query: `contributionsCollection.contributionCalendar` + `repositories(first:100, ownerAffiliations:OWNER, privacy:PUBLIC, orderBy:{field:PUSHED_AT})`. A pure `parse()` function **with unit tests** (fixture JSON).
- [x] **T3.2 `/api/cron/github-sync`.** Requires `Authorization: Bearer ${CRON_SECRET}`. Upserts `GithubRepo` (keeps `hidden` and `promotedProjectId`), upserts `GithubSnapshot`, inserts `SyncLog`, then `revalidateTag('github')`. `vercel.json` cron: `30 21 * * *` (03:00 IST).
- [x] **T3.3 Signal bento (maazx style).** Contribution **mesh** (SVG nodes, HUD colours, hover tooltip with date and count), totals and streak tile, **New repos** tile (top 4 by push, NEW badge if created < 30 days ago), **Flagged** tile = repos promoted to projects, LinkedIn/email tiles.
- [x] **T3.4 Fallback.** If the snapshot is missing or older than 7 days, show the last data with a muted "synced <date>" label. **Never show an error tile.**

### Phase 4: Story sections (✅ Completed)
- [x] **T4.1 Bounty Board.** Poster cards / vertical timeline (maazx style): event, organiser, result, crew, proof link.
- [x] **T4.2 Arcs timeline.** 2024 → now, merging timeline items, projects and hackathons. A "Show everything" toggle draws a scroll-linked web-line.
- [x] **T4.3 Skills.** Grouped. Each skill links to the projects that prove it. No bars or percentages.
- [x] **T4.4 How I Think + Currently Building + `/uses`.** Hairline-divided log rows for `How I Think` (leerob style).

### Phase 5: Admin (owner only) (✅ Completed)
- [x] **T5.1 Port auth from `D:\DSA-Tracker\lib\auth\*`.** Port `session.ts`, `crypto.ts`, `totp.ts`, `webauthn.ts`, `backup-codes.ts` and the `middleware.ts` HMAC check. Adapt to a single `AdminUser`: rename the cookie to `pf_admin`, set the RP name to "Devesh Portfolio Admin", set TOTP issuer, drop member/request-access logic, and support multiple passkeys (`passkeys[]`, e.g. laptop + phone). **Audit & upgrade fixes while porting:**
  - Use `crypto.timingSafeEqual` for the HMAC comparison in `verifySession` (DSA-Tracker used `!==`).
  - Use `await cookies()` (required in Next.js 15+).
  - Set `userVerification: "required"` on WebAuthn options for single-factor passkey login, and update SimpleWebAuthn calls if installing v10+ (`userID` as `Uint8Array`, `credential` object).
  - Store WebAuthn challenges in a short-lived (5 min) HMAC-signed `httpOnly` cookie or DB row and clear on first use (no replay).
  - Put all admin API routes under `/admin/api/*` (or use Server Actions in `/admin`) so the cookie can safely stay `httpOnly`, `secure`, `sameSite=strict`, `path=/admin`.
- [x] **T5.2 One-time setup** at `/admin/setup/[token]`. Valid only if the token equals `ADMIN_SETUP_TOKEN` **and** `setupCompletedAt` is null. Flow: register passkey → scan TOTP QR → confirm a code → show 8 backup codes once → mark setup complete (the route returns 404 after that).
- [x] **T5.3 Login** at `/admin/login`. Passkey (primary) **or** username + TOTP **or** backup code. Rate limit 5 attempts per 15 min per IP + account lockout. Each TOTP step is accepted only once (store the last used step). Generic error messages.
- [x] **T5.4 Guard.** Middleware protects `/admin/**` (except login and setup). **Every** server action and admin API route also calls `requireAdmin()`, plus a CSRF/Origin check on mutations.
- [x] **T5.5 Admin screens** (plain, fast UI, no lore):
  - Dashboard: last sync, unread messages, quick links
  - **Repo inbox:** list `GithubRepo` with Promote (pre-fills a Project) / Hide
  - **Projects:** CRUD, tier, status, drag-to-reorder `sortWeight`, Markdown editor + preview, image upload, published toggle, trace JSON
  - Hackathons, Timeline, Skills, Write-ups: CRUD
  - Settings: hero lines, open-to, now building/learning, socials, **resume PDF upload** (Vercel Blob, PDF type and ≤ 5 MB checked server-side)
  - **Inbox:** messages with read/replied/delete and a "Reply by email" mailto link
  - Every save validates with zod, then calls `revalidateTag`.
- [x] 🛑 **Checkpoint B:** run `run-security-scanner` + `determine-threat-model` on auth and admin. The owner tests enrolment on the laptop and TOTP on the phone.

### Phase 6: Contact (✅ Completed)
- [x] **T6.1 Terminal-style form UI** (`> name`, `> email`, `> message`) with a hidden **honeypot** field and success and error states (aria-live).
- [x] **T6.2 `/api/contact`.** zod validation (length limits), honeypot check, **rate limit 3 per 10 min per IP** (DB-backed, IP stored as a salted hash), then save the `Message` **first**, then `Promise.allSettled([telegram, resend])` and record delivery status. Telegram: `sendMessage` with plain text (escaped). Email: Resend to `CONTACT_TO_EMAIL` with `reply_to` set to the visitor. Return success if the DB save worked.
- [x] **T6.3** Optional `wa.me` link if the owner approves showing the phone number. *(Owner decision: skipped to keep phone number private.)*

### Phase 7: Delight (✅ Completed)
- [x] **T7.1 ⌘K palette** (`cmdk`): jump to sections and projects, copy email, toggle theme and view, open resume.
- [x] **T7.2 Copy email** button with a "Copied" state. Resume shows "updated <date>".
- [x] **T7.3 Achievement toasts.** Lore mode only, off under reduced motion, at most 3 per session, stored in localStorage.
- [x] **T7.4 Cursor spotlight** (Brittany style) on desktop, hidden in Recruiter View.

### Phase 8: Polish (✅ Completed)
- [x] **T8.1 SEO:** metadata, OG image, `sitemap.ts`, `robots.ts` (disallow `/admin`), favicon from the crest `[BLANK: crest]`, JSON-LD `Person`.
- [x] **T8.2** `@vercel/analytics` + custom events (project click, resume download, contact sent).
- [x] **T8.3 Accessibility audit:** keyboard path through every section, focus rings, AA contrast in both themes and in Recruiter View.
- [x] **T8.4 Performance:** Lighthouse mobile ≥ 90, CLS = 0, JS budget checked, images via `next/image`.
- [x] **T8.5 Security headers:** CSP, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy.
- [x] 🛑 **Checkpoint C:** browser check at 390px and 1440px in both themes and in Recruiter View.

### Phase 9: Ship (Full Portfolio Live)
- [ ] **T9.1** Push to GitHub, import into Vercel, set env vars, run the migration against prod, run the seed once.
- [ ] **T9.2** Owner opens `/admin/setup/<token>` on the prod domain (the passkey is tied to the domain, so **re-enrol after a domain change**).
- [ ] **T9.3** Domain + DNS + canonical redirect, then Search Console sitemap.
- [ ] **T9.4** Trigger the cron manually once and confirm the Signal section fills in.

### Phase 10 (Final Milestone): Site-Wide 3D Cat Familiar (`mcp-for-blender`)
> Built **last** because 3D modeling, rigging, and site-wide interaction take the most effort—the live portfolio ships cleanly in Phase 9 first.
> **Owner decision:** Build an **original custom cat in Blender** (no third-party downloaded assets) for full creative freedom and visual cohesion with the HUD. Keep Blender checks lightweight (**EEVEE viewport only, no Cycles**) for the owner's ~8 GB RAM / integrated GPU laptop.

- [ ] **T10.1 Blender MCP setup & cat references.** Owner installs Blender 3.0+ (4.x LTS preferred) and `uv` (`winget install --id=astral-sh.uv -e`), adds 2–4 cat reference images to `References/cat/` (front, side, color/style vibe), then configures `mcp-for-blender` (`https://github.com/ahujasid/mcp-for-blender`): `uvx mcp-for-blender setup` + enable **Interface: MCP for Blender** add-on in Blender (port `9876`).
- [ ] **T10.2 Model, rig & animate in Blender.** Using `mcp-for-blender` + `blender-modeling` + `blender-animation` skills, build an original low-poly cat matching `References/cat/` (stylized toon/flat-shaded material matching our navy/gold/blue HUD palette). **Two-pass rule:** finalize and get owner approval on the static mesh + proportions first, *then* rig and animate. Export Draco/meshopt `.glb` (**< 300 KB**) + static WebP fallback sprites (`idle`, `sleep`). Required animation clips: `idle`, `look`, `trot`, `flinch`, `rewind-spin`, `happy-hop`, `curious-peek`, `purr-wiggle`, `swat`, `sleep`.
- [ ] **T10.3 Site-wide Familiar host.** Mount a single persistent, lazy-loaded R3F overlay (`dynamic(..., { ssr: false })`, initialized on `requestIdleCallback` after first paint) across **all public routes** (`/`, `/projects/[slug]`, `/uses`). Canvas uses `pointer-events: none` with an interactive hit-box only over the cat so it never blocks page clicks. Add a subtle "Call / Hide cat" toggle in the nav/dock (persisted in `localStorage`). Completely unmounted in Recruiter View and `/admin`.
- [ ] **T10.4 Cat persona & section-aware behaviours.** Driven by a tiny shared `FamiliarProvider` context (active section via IntersectionObserver, scroll velocity, hovered project, hero loop events):
  - **Hero:** perches near the Status Window; head/eyes track pointer; reacts to the Return-by-Checkpoint loop (`flinch` on `Failure ✗`, `rewind-spin` on `Rewind ↺`, `happy-hop` on `Verified ✓`).
  - **Scrolling:** trots/shifts along the viewport edge between sections; ears flatten briefly during fast scrolling.
  - **Initiative / Dossiers:** `curious-peek` toward hovered flagship cards; on dossiers, perches near the architecture/trace replay with short context quips.
  - **Signal (GitHub):** bats playfully toward active contribution nodes.
  - **Contact:** sits beside the terminal form (`"he actually replies on Telegram"`), perks up on successful send.
  - **Footer (Josh Comeau inspired):** curls up and naps (`Zzz`) at the bottom of the page.
  - **Direct interaction (real cat attitude):** click/pet → `purr-wiggle` + Bruno-style tiny speech bubble (rotating persona lines: *"I'm Ctrl. Don't tell Devesh I broke prod."*, *"Press ⌘K, human."*, *"No treats, only checkpoints."*). Double-click/poke → playful `swat` + annoyed tail flick. 30s idle → curls up to `sleep`.
- [ ] **T10.5 Performance & capability gate.** `frameloop="demand"`, pauses when tab is hidden, falls back to the static WebP sprite when `prefers-reduced-motion`, Recruiter View, `saveData`, no WebGL, or low-power mobile (`hardwareConcurrency ≤ 4`). Re-run Lighthouse to verify mobile ≥ 90 and hero LCP is unaffected.
- [ ] 🛑 **Checkpoint D:** Owner reviews the site-wide cat familiar across desktop and mobile before final deploy.

**MVP order:** T0 → T1.1–T1.2 → T2.1–T2.3 → T5 → T6 → T8.1 → T9. Then T3, T2.4–T2.6, T4, T7, T8, and finally **T10 (Cat Familiar)**.

---

## 7. Seed content (from resume, owner may edit in admin)

- **Hero:** "Devesh Dolas" · class line `[BLANK]` · value line: "I build agentic AI and LLM systems end to end." · Pune, India · open-to: "AI / backend engineering internship" `[BLANK: window]`
- **Projects** (tier `[BLANK]`, the owner sets flagships in admin):
  - Nexus: Adaptive Learning Platform (Live) · LangGraph, FastAPI, Next.js, Supabase · github.com/Dev-43/Nexus_ · 9-node StateGraph, SSE roadmap, NIM→Gemini routing, 40 RPM limiter, 146 tests
  - ForgeTrail: Autonomous VS Code Coding Agent · TypeScript, MCP, VS Code API · github.com/Dev-43/forgetrail · Techfest IIT Bombay Forge-a-thon, Stop < 100 ms, 12k-token budget, 73 tests
  - CrossCheck: AI Agent Verification & Reputation (Hackathon entry) · Docker, ERC-8004, x402 · github.com/Dev-43/monad-blitz-pune
  - DSA Tracker (Shipped) · Next.js, TypeScript, Prisma · github.com/Dev-43/DSA_Tracker · TOTP + WebAuthn, daily sync, heatmap
  - Aerothon 2026 RL system (Hackathon entry) · github.com/Dev-43/IIT_HAl
  - BehaviorShield (Learning/paper) · SecureVault (Learning)
  - `[BLANK: confirm]` VisMark, MIRA, TrustHire, SkillBridge, IEEE SYNAPSE 2026 site
- **Hackathons:** Aerothon 2026 HAL × IIT Indore (National finalist) · Techfest IIT Bombay Forge-a-thon · Monad Blitz Pune V2 · `[BLANK]` PayPal, Firebase, Nebius×NVIDIA, Amazon
- **Timeline / Leadership:** B.Tech CE AISSMS IOIT 2024–2028 (CGPA 8.97) · Technical Secretary, IEEE AISSMS IOIT SB · Organizer, GDGoC AISSMS IOIT · AICTE–EduSkills Google AI-ML Virtual Internship
- **Skills:** the resume's skill groups (Languages, AI/LLM, Backend & Infra, Frontend & Tools, Security)

---

## 8. Owner to-do (blocks the tasks named)
| Item | Blocks |
|---|---|
| Neon Postgres (`DATABASE_URL`, `DIRECT_URL`) + Vercel Blob token | T0.5 / T5.5 |
| GitHub fine-grained token | T3 |
| Telegram bot (@BotFather) + chat ID, Resend key | T6 |
| Resume PDF | T5.5 / launch |
| Flagships, hackathon results, write-ups, crest, domain | content, after launch OK |
| Cat reference images in `References/cat/` + Blender with `mcp-for-blender` enabled | T10 (final) |

## 9. Visual references (what to borrow from `References/*.mp4`)
- **`maaz.mp4` (`maazx.dev`):** Top floating pill nav, hero metadata pills (location, live clock, resume), diagonal ambient spotlight, GitHub bento layout, segmented project filter tabs, GitHub-icon fallback thumbnails, circular-logo hackathon timeline. *(Avoid: visible "Error fetching data!" tile—our DB fallback prevents it.)*
- **`brittany.mp4` (`brittanychiang.com`):** Deep navy rhythm, sticky left section-spy rail with indicator lines, cursor spotlight, sibling-card dimming on hover (`group-hover`), inline metric badges.
- **`joshwa.mp4` (`joshwcomeau.com`):** Mascot presence extending to the footer (inspires our site-wide cat napping in the footer) and smooth dark/light theme polish.
- **`rauno.mp4` (`rauno.me`):** Top-center tick-ruler scroll progress, crisp card focus, inline `Copy email → Copied` feedback.
- **`brono.mp4` (`bruno-simon.com`):** Perspective `×`-marker coordinate grid (as static SVG behind hero) and tiny floating speech bubbles (for the cat's persona). *(Avoid: heavy full-page 3D world.)*
- **`leerob.com`:** Inline `Default | Long` density switch and hairline-divided essay rows (`How I Think`).
- **Cat references:** To be added by owner in `References/cat/` before Phase 10.

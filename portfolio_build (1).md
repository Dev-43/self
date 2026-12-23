# PORTFOLIO_BUILD.md: "Reincarnated as an Agent Engineer"

> Locked spec for an AI coding agent (Antigravity). Build exactly what is written. Where a value is marked **[BLANK]**, leave a clearly labelled placeholder and do not invent content.

## 1. Purpose and success criteria

- **Owner:** Devesh, third-year B.Tech Computer Engineering, AISSMS IOIT Pune.
- **Target role:** Paid internship in **AI + Agent Systems Engineering** (backed by strong backend and system design). The portfolio commits to this unified narrative; separate tailored resumes handle pure Backend vs. AI+SDE applications.
- **Goal:** A recruiter or founder understands in 30 seconds that he builds real agent systems, and can verify it in 2 minutes.
- **Success checks:**
  - Hero, three flagships, and the contact button are reachable without wading through lore.
  - Every themed label has a plain-English subtitle.
  - Loads fast on a mid-range phone.
  - Every project has a status badge and honest one-line description.
  - Adding a project requires editing **one data file only**.

## 2. Concept

**Theme:** A reincarnated engineer levelling up. Mood only is borrowed from the owner's favourites. **No logos, characters, sigils, panels, or quotes from Marvel, Disney, or any anime.** All art, names, and icons are original.

**Visual consolidation rule:** Use **one** primary visual language across the site—**dark tactical HUD + subtle glowing web-lines**. Let the other inspirations live purely in section names, copy, and layout structure so surfaces never clash.

| Inspiration | Mood borrowed | Site element |
|---|---|---|
| Avengers (the organisation) | Assembling, mission files | "The Initiative": project roster and mission dossiers |
| Spider-Man | Relatable student builder, web-lines, suit upgrades | Subtle web-lines linking project nodes; version badges Mk1 to Mk3 on projects that iterated |
| Re:Zero | Checkpoint, fail, rewind, retry | Hero animation: an agent loop that fails, rewinds to a checkpoint, retries, and succeeds |
| One Piece | Crew, bounties, own flag | Bounty Board (hackathons), Crew (teammates), original flag/crest |
| Mushoku Tensei | Growth from zero through arcs | "Arcs": timeline of learning and shipping |
| Slime (Tensura) | Acquiring skills, building a nation | "Status Window": skills tied to proving projects; multi-agent as a "nation" |

**Plain-label rule:** Every themed title carries a plain-English subtitle, e.g. *The Initiative / Projects*, *Bounty Board / Hackathons*, *Arcs / Timeline*, *Status Window / Skills*, *Send a Message / Contact*.

## 3. Visual system and inspiration references

### Locked color tokens

Both themes must meet WCAG AA contrast (≥ 4.5:1 for body text). Light mode is a designed warm archival-paper scene, not a raw color inversion.

| Token | Dark (default) | Light (alternate) | Usage |
|---|---|---|---|
| `--bg-canvas` | `#0B1120` | `#F6F4EF` | Main page background |
| `--bg-surface` | `#111A2E` | `#FFFFFF` | Cards, dossiers, status panels |
| `--bg-elevated` | `#17223B` | `#EFECE4` | Hover states, subtle strips, code blocks |
| `--border-hud` | `#1E293B` | `#D6D1C4` | 1px HUD hairline borders |
| `--text-primary` | `#E6EDF3` | `#0F172A` | Headings and primary copy |
| `--text-muted` | `#94A3B8` | `#475569` | Subtitles, metadata, timestamps |
| `--accent-gold` | `#EAB308` | `#B45309` | Active missions, verified states, primary CTA highlight |
| `--accent-blue` | `#38BDF8` | `#0284C7` | Links, web-lines, interactive focus rings |
| `--status-error` | `#F87171` | `#DC2626` | Error state in hero loop and form validation only |

### Locked typography (loaded via `next/font/google`)

| Role | Font | Weights | Usage |
|---|---|---|---|
| Headings | [Newsreader](https://fonts.google.com/specimen/Newsreader) | 500, 600, 700 | Hero headline, section titles, dossier headings |
| Body UI | [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) | 400, 500, 600 | Paragraphs, descriptions, buttons, recruiter view |
| HUD / Labels | [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) | 400, 500 | Badges, timestamps, metrics, terminal labels, version tags |
| Aside (sparing) | [Caveat](https://fonts.google.com/specimen/Caveat) | 500 | Anime-style margin notes (strictly max 1 per section; hidden in Recruiter View) |

### Visual and interaction inspiration references

Use these exact references for layout discipline, dark-mode contrast, and lightweight SVG motion. Borrow the craft patterns only—do not copy branding or text.

| Element | Reference | What to borrow |
|---|---|---|
| Dark-navy portfolio rhythm & recruiter scan | [Brittany Chiang](https://brittanychiang.com/) | Deep navy-slate canvas, crisp hierarchy, sticky navigation, clean scannable project cards |
| Tactical HUD borders & dark/light contrast | [Linear UI Redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) | Restrained hairline borders, calm neutral surfaces, disciplined accent usage without neon clutter |
| Glowing web-lines connecting project nodes | [Magic UI Animated Beam](https://magicui.design/docs/components/animated-beam) | Lightweight SVG path beams linking flagship cards and timeline nodes |
| Active mission card highlight | [Magic UI Border Beam](https://magicui.design/docs/components/border-beam) | Subtle gold border trace on hover or active flagship cards (never all cards at once) |
| Subtle HUD background texture | [Magic UI Grid Pattern](https://magicui.design/docs/components/grid-pattern) | Low-opacity static SVG grid behind the hero only (disabled on mobile and in Recruiter View) |
| SVG path drawing & scroll-linked lines | [Motion SVG Animation](https://motion.dev/docs/react-svg-animation) & [Motion Scroll Animations](https://motion.dev/docs/react-scroll-animations) | Smooth `pathLength` drawing for web-lines tied to scroll progress |

- **Own crest:** An original geometric emblem for Devesh (e.g., a minimal loop or circuit-tree SVG). **[BLANK: design later]**
- **Motion:** Purposeful only. One signature hero animation, scroll-linked web-lines between flagship/arc nodes, and light fade/reveal transitions elsewhere.

## 4. Information architecture

Single-page scroll plus `/projects/[slug]` dossier routes. Sticky minimal nav (plain labels + Recruiter View toggle + theme toggle) and a floating social dock (GitHub, LinkedIn, email, resume).

1. **Hero (Status Window):** Name, class line (e.g., "Agent Engineer, Lv. in progress"), one-line value statement, location (Pune, India), live local time (IST), "open to" status **[BLANK: confirm exact internship window/role line]**, buttons: *See projects*, *Resume*, *Contact*. Re:Zero agent-loop visual beside the text on desktop (stacked below on mobile).
   - **Hero signature animation ("Return by Checkpoint"):** Build as a lightweight, self-contained **SVG + Motion state-machine component** (no WebGL/Three.js). Animate a 5-node horizontal/looping agent trace:
     1. `Plan` (neutral blue pulse)
     2. `Tool Call` (active trace)
     3. `Failure ✗` (brief `--status-error` flash + checkpoint marker)
     4. `Rewind ↺` (animated reverse stroke back to checkpoint node)
     5. `Retry → Verified ✓` (locks in with `--accent-gold` glow, holds 2.5s, then loops softly).
   - Respect `prefers-reduced-motion` and Recruiter View by rendering the clean static `Verified ✓` state diagram with no animation.
2. **The Initiative (Flagships):** 3 to 4 roster cards linked by subtle SVG web-lines. **[BLANK: owner chooses flagships later]**
3. **Dossiers:** One `/projects/[slug]` page per flagship (see Section 6).
4. **Missions (Standard projects):** Compact 2-column cards.
5. **Training Grounds (Archive):** Every other project in a filterable grid.
6. **Bounty Board (Hackathons):** Poster-style HUD cards, each with event, project, result, and link. Include organiser credentials (IEEE SYNAPSE 2026, IEEE Technical Secretary).
7. **Arcs (Timeline):** Chronological growth timeline. Toggle "Show everything" connects all projects vertically with a scroll-linked SVG web-line.
8. **Status Window (Skills):** Each skill listed beside the specific project(s) that prove it (clickable links to cards/dossiers). No invented power levels, bars, or percentages.
9. **How I Think:** 2 to 3 short decision/failure write-ups. **[BLANK: owner writes in own words]**
10. **Currently Building:** Compact strip showing *now building* and *now learning*. **[BLANK]**
11. **Send a Message (Contact):** Terminal-styled contact form plus direct email and LinkedIn links.
12. **Footer:** Social links, resume download, small credit line.

## 5. Project tiers and data

Three tiers, **all projects visible**:

- **Flagship:** Full dossier page (`/projects/[slug]`).
- **Mission:** Shipped or working, compact card.
- **Training Ground:** Everything else, honestly labelled ("learning build", "hackathon prototype", "paused, lessons kept").

**Status badges (fixed set):** `Shipped`, `Live`, `Prototype`, `Hackathon entry`, `In progress`, `Learning`, `Paused`.

**Single data file (`src/data/projects.ts`).** Adding or editing any project must only require editing this file (plus an optional MDX file for flagships):

| Field | Notes |
|---|---|
| `id` / `slug` | Unique, URL-safe |
| `title` | Project name |
| `tier` | `flagship` \| `mission` \| `training` |
| `status` | One badge from the fixed set |
| `year` / `dates` | For sorting and Arcs timeline |
| `tags` | e.g., `agents`, `full-stack`, `backend`, `security`, `hackathon`, `college` |
| `summary` | One honest line |
| `problem`, `approach`, `result` | Used in dossier or expanded card |
| `stack` | List of tools (also drives Status Window skill links) |
| `links` | `source`, `live`, `demoVideo` (each optional) |
| `metric` | One measurable result, optional **[BLANK per project]** |
| `versions` | Optional `Mk1` / `Mk2` / `Mk3` iteration notes |
| `dossier` | Optional MDX filename for long-form flagship dossier |
| `sortWeight` | Manual strength ordering |

**Candidate projects (confirm each before publishing):** Nexus_, CrossCheck, VisMark, DSA Tracker, MIRA, TrustHire, SkillBridge, IEEE SYNAPSE 2026 site, plus hackathon entries (PayPal, Firebase hybrid AI, Nebius x NVIDIA, TrueFoundry Forge-a-thon, Amazon). **[BLANK: owner confirms list, tiers, flagships, and which are public]**

**Archive controls:** Filter by tag, year, status; sort by strength (default) or newest; instant client-side search box.

## 6. Dossier template (flagships only)

Sections in strict order:
1. **Mission** (one line)
2. **Threat** (the problem)
3. **Approach** (decisions, trade-offs, and alternatives rejected)
4. **Architecture** (clean diagram using [Mermaid](https://mermaid.js.org/syntax/flowchart.html) or hand-crafted SVG)
5. **Suit upgrades** (`Mk1` → `Mk2` → `Mk3` iteration notes)
6. **Outcome** (measurable metric + demo GIF/video)
7. **Stack**
8. **Links** (live demo, repo, video)
9. **What I'd do next**

## 7. Recruiter view ("Skip the lore")

- **Single-tree implementation:** Controlled by a global toggle (`data-view="recruiter"` persisted in `localStorage`) using the **exact same components and data**—do not build a separate duplicate set of pages.
- **Behavior when active:**
  - Hides decorative layers (hero animation, web-lines, grid pattern, brush asides).
  - Replaces themed section headings with their plain-English subtitles (*Projects*, *Hackathons*, *Timeline*, *Skills*, *Contact*).
  - Tightens spacing into a clean, single-column fast-scan layout: summary, flagship projects, experience/hackathons, skills, resume button, and contact.
- Must be reachable from the sticky top nav on every page.

## 8. Must-haves checklist

**Credibility**
- [ ] Live link, demo video or GIF, and one metric per flagship
- [ ] Downloadable Resume PDF
- [ ] "Open to" line stating target internship role and availability
- [ ] How I Think write-ups present

**Sharing and discovery**
- [ ] Open Graph image, title, and description for link previews
- [ ] Favicon generated from original crest
- [ ] Sitemap and proper meta tags
- [ ] Privacy-friendly analytics (page views, project clicks)

**Quality**
- [ ] Mobile-first, tested on a mid-range phone
- [ ] `prefers-reduced-motion` honoured globally
- [ ] WCAG AA readable contrast in both dark and light themes
- [ ] Full keyboard navigation and visible focus rings
- [ ] Image optimisation (`next/image`) and lazy loading
- [ ] Contact form includes honeypot spam trap, per-IP rate limiting, and clear success/error states

**Maintenance**
- [ ] Single data file drives Projects, Archive, Arcs, and Status Window skills (no live GitHub API dependency in v1)
- [ ] "Currently building" strip stored in one simple config object

## 9. Performance and motion budget

- **One** animated hero scene (pure SVG + Motion). Elsewhere, static art or light CSS/Motion transitions only.
- **Zero 3D / WebGL in v1** to keep bundle size small and local dev fast.
- Target: fast first paint on a mid-range phone, zero layout shift (CLS = 0), no animated full-screen textures on mobile.
- Keep shipped JS lean; load heavy utilities (e.g., diagram renderers) only on dossier routes.

## 10. Tech stack

| Layer | Choice | Reference & Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | [Next.js App Router Docs](https://nextjs.org/docs/app) — static generation, clean `/projects/[slug]` routing, seamless Vercel deploy |
| Styling | Tailwind CSS | Fast, consistent CSS custom properties for dark/light/recruiter modes |
| Motion | Motion (Framer Motion) | [Motion SVG](https://motion.dev/docs/react-svg-animation) & [Scroll Docs](https://motion.dev/docs/react-scroll-animations) — handles hero loop and scroll-linked web-lines without adding GSAP |
| Content | Single typed data file (`src/data/projects.ts`) + MDX for dossiers | One-file project additions, zero CMS overhead |
| Diagrams | Mermaid or hand-crafted SVG | [Mermaid Flowchart Docs](https://mermaid.js.org/syntax/flowchart.html) — light, crisp architecture diagrams |
| Contact | Resend via Next.js Route Handler + honeypot + rate limit | [Resend Next.js Guide](https://resend.com/docs/send-with-nextjs) — free tier, no database or third-party CAPTCHA needed |
| Analytics | Vercel Analytics or Plausible/Umami | Privacy-friendly, lightweight |
| Fonts | Google Fonts via `next/font/google` | Zero layout shift |
| Hosting | Vercel (free tier) | Simplest deploy, automatic preview URLs |
| Repo | GitHub (public or private) | Triggers automatic deploys |

**Local dev note:** The owner's laptop is low-spec (~8 GB RAM, integrated GPU). Keep dev builds light, avoid WebGL/heavy bundlers, and test performance on a real mid-range phone.

## 11. Build order (strict, do not skip ahead)

1. **Scaffold:** Next.js + TypeScript + Tailwind; locked color tokens and Google Fonts; dark/light theme; layout with sticky nav and social dock.
2. **Data layer:** `src/data/projects.ts` with TypeScript types, 3–4 placeholder entries marked `[BLANK]` where real facts are pending, and filter/sort helpers.
3. **Hero:** Status window with static layout first; then add the SVG + Motion Re:Zero checkpoint loop animation.
4. **Initiative roster + SVG web-lines.**
5. **Dossier route (`/projects/[slug]`) + template** using one flagship placeholder.
6. **Missions + Training Grounds** with tag/year/status filters, search, and status badges.
7. **Bounty Board and Arcs** (with "Show everything" chronological web-line toggle).
8. **Status Window (skills)** dynamically derived from/linked to proving projects.
9. **How I Think and Currently Building** strips.
10. **Contact form + Resend route handler** (with honeypot field, rate limit, and success/error states).
11. **Recruiter view toggle** (`data-view="recruiter"`) and plain-label audit.
12. **Polish:** OG image, SEO/sitemap, analytics, keyboard accessibility, reduced motion, image optimisation.
13. **Mobile pass and performance pass** on a real mid-range phone.
14. **Deploy** (Section 12), then replace `[BLANK]` placeholders with real content.

**MVP cut (ship first):** Steps 1 to 5, 10, 11, 14. Archive, Arcs, Bounty Board, and polish follow right after.

**Agent rules:** Follow this file literally; no extra pages, libraries, or features; no copyrighted assets; no invented project facts, metrics, or dates; keep gaps clearly marked **[BLANK]**; complete one build step at a time with a clean working build at each step.

## 12. Deployment and domain

1. **Push** the repo to GitHub.
2. **Vercel:** Import the repo, accept Next.js defaults, and deploy for an immediate `*.vercel.app` URL.
3. **Environment variables:** Add `RESEND_API_KEY` and contact-form recipient email in Vercel Project Settings—never commit secrets to the repo.
4. **Buy a domain:** Compare Cloudflare Registrar, Namecheap, or Porkbun for a `.dev` domain (HTTPS-only, handled automatically by Vercel). Also check whether the GitHub Student Developer Pack currently includes a free first-year domain.
5. **Connect in Vercel:** Project Settings → Domains → add your domain and follow the shown DNS records.
6. **DNS at registrar:** Add the A record (root) and CNAME (`www`), or switch nameservers to Vercel.
7. **Redirects:** Pick one canonical address (root or `www`) and redirect the other to it.
8. **Email on your domain (optional):** Set up email forwarding (e.g., `hello@yourdomain.dev`) through your registrar and add it to the site and resume.
9. **Post-launch:** Update links on LinkedIn, GitHub, and resume; test link previews in LinkedIn and WhatsApp; submit the sitemap to Google Search Console.

## 13. Content to prepare (owner, before or during build)

- [ ] Final project list with tiers, statuses, and public/private decisions
- [ ] Flagship choices and dossier notes (decisions & alternatives rejected in own words)
- [ ] One measurable metric per flagship
- [ ] Short demo videos or GIFs
- [ ] Resume PDF (tailored lanes as needed)
- [ ] Short bio line and "open to" internship window
- [ ] Original crest SVG design
- [ ] 2 to 3 How I Think write-ups
- [ ] Domain name decision

## 14. Out of scope for v1

Blog engine, user accounts, CMS, comments, newsletter, 3D / WebGL / React Three Fiber, live GitHub API auto-fetching, full 3D world map, and audio. Revisit after launch.

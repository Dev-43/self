export type SeedProjectTier = "flagship" | "mission" | "training";

export type SeedProjectStatus =
  | "Shipped"
  | "Live"
  | "Prototype"
  | "HackathonEntry"
  | "InProgress"
  | "Learning"
  | "Paused";

export type SeedTimelineKind = "education" | "leadership" | "milestone";

export type SeedSkillGroup =
  | "Languages"
  | "AI"
  | "Backend"
  | "Frontend"
  | "Security";

export interface SeedSiteSettings {
  id: "singleton";
  name: string;
  classLine: string;
  valueLine: string;
  location: string;
  openTo: string;
  availability: string;
  nowBuilding: string;
  nowLearning: string;
  resumeUrl: string;
  resumeUpdatedAt: string | null;
  socials: {
    github: string;
    linkedin: string;
    email: string;
  };
}

export interface SeedProject {
  id: string;
  slug: string;
  title: string;
  tier: SeedProjectTier;
  status: SeedProjectStatus;
  startDate: string;
  endDate: string | null;
  tags: string[];
  summary: string;
  problem: string | null;
  approach: string | null;
  result: string | null;
  stack: string[];
  sourceUrl: string | null;
  liveUrl: string | null;
  demoUrl: string | null;
  metric: string | null;
  versions: Record<string, string> | null;
  trace: unknown | null;
  dossierMd: string | null;
  images: string[];
  githubRepo: string | null;
  sortWeight: number;
  published: boolean;
}

export interface SeedHackathon {
  id: string;
  event: string;
  organiser: string;
  date: string;
  projectId: string | null;
  result: string;
  crew: string[];
  proofUrl: string | null;
  published: boolean;
}

export interface SeedTimelineItem {
  id: string;
  date: string;
  title: string;
  kind: SeedTimelineKind;
  body: string | null;
  published: boolean;
}

export interface SeedSkill {
  id: string;
  name: string;
  group: SeedSkillGroup;
  projectIds: string[];
}

export interface SeedWriteup {
  id: string;
  slug: string;
  title: string;
  bodyMd: string;
  published: boolean;
  order: number;
}

export interface SeedGithubSnapshot {
  id: "singleton";
  contributions: Array<{ date: string; count: number }>;
  totalYear: number;
  streak: number;
  fetchedAt: string;
}

export const SEED_SITE_SETTINGS: SeedSiteSettings = {
  id: "singleton",
  name: "Devesh Dolas",
  classLine: "[BLANK: class line]",
  valueLine: "I build agentic AI and LLM systems end to end.",
  location: "Pune, India",
  openTo: "AI / backend engineering internship",
  availability: "[BLANK: window]",
  nowBuilding: "[BLANK: now building]",
  nowLearning: "[BLANK: now learning]",
  resumeUrl: "[BLANK: resume PDF URL]",
  resumeUpdatedAt: null,
  socials: {
    github: "https://github.com/Dev-43",
    linkedin: "https://www.linkedin.com/in/devesh-dolas4353",
    email: "deveshdolas9@gmail.com",
  },
};

export const SEED_PROJECTS: SeedProject[] = [
  {
    id: "proj-nexus",
    slug: "nexus",
    title: "Nexus: Adaptive Learning Platform",
    tier: "flagship",
    status: "Live",
    startDate: "[BLANK: startDate]",
    endDate: null,
    tags: ["agents", "full-stack", "backend"],
    summary:
      "9-node LangGraph StateGraph platform with adaptive assessment, SSE-streamed roadmap generation, gate tests, and concept-gap analysis.",
    problem: "[BLANK: problem statement in owner words]",
    approach:
      "Built a 9-node LangGraph StateGraph with Pydantic-validated outputs, multi-model routing (NVIDIA NIM primary, Gemini fallback), a custom 40 RPM sliding-window rate limiter, deterministic offline fallbacks, and human-in-the-loop roadmap regeneration.",
    result:
      "146 automated tests; deployed on Vercel and Render with Supabase Auth and Row-Level Security.",
    stack: [
      "Python",
      "TypeScript",
      "SQL",
      "LangGraph",
      "LangChain",
      "Pydantic structured output",
      "multi-model routing",
      "FastAPI",
      "PostgreSQL",
      "Supabase (Auth, RLS)",
      "SSE streaming",
      "rate limiting",
      "Next.js (App Router)",
      "React",
      "Tailwind CSS",
      "Vercel",
      "Render",
    ],
    sourceUrl: "https://github.com/Dev-43/Nexus_",
    liveUrl: "[BLANK: live URL]",
    demoUrl: null,
    metric: "9-node StateGraph · 40 RPM limiter · 146 automated tests",
    versions: null,
    trace: [
      {
        step: "plan",
        detail: "Adaptive assessment initializes learner state in the 9-node LangGraph StateGraph.",
      },
      {
        step: "tool",
        detail: "Primary LLM request routed to NVIDIA NIM within the 40 RPM sliding-window limiter.",
      },
      {
        step: "fail",
        detail: "Upstream LLM error or Pydantic structured-output validation failure detected.",
      },
      {
        step: "rewind",
        detail: "StateGraph rewinds to node checkpoint and fails over to Gemini / deterministic fallback.",
      },
      {
        step: "verified",
        detail: "Pydantic-validated roadmap streamed over SSE without crashing client state.",
      },
    ],
    dossierMd: null,
    images: [],
    githubRepo: "Dev-43/Nexus_",
    sortWeight: 100,
    published: true,
  },
  {
    id: "proj-forgetrail",
    slug: "forgetrail",
    title: "ForgeTrail: Autonomous VS Code Coding Agent",
    tier: "flagship",
    status: "HackathonEntry",
    startDate: "[BLANK: startDate]",
    endDate: null,
    tags: ["agents", "backend", "security", "hackathon"],
    summary:
      "Autonomous VS Code coding agent with local MCP Streamable HTTP server, path-guard sandboxing, atomic edit queue, and native diff approval.",
    problem: "[BLANK: problem statement in owner words]",
    approach:
      "Core engine owner in a 4-person team at Techfest IIT Bombay Forge-a-thon: built local MCP Streamable HTTP server, path-guard sandboxing, run state machine, atomic per-file edit queue, byte-for-byte undo store, 12,000-token context budget, and multi-provider failover.",
    result:
      "Every file change held for approval in VS Code native diff editor; Stop cancels in under 100 ms with zero partial writes; 73 unit and integration tests.",
    stack: [
      "TypeScript",
      "MCP (Model Context Protocol)",
      "agentic workflows",
      "multi-model routing",
      "Node.js",
      "VS Code Extension API",
      "Git",
    ],
    sourceUrl: "https://github.com/Dev-43/forgetrail",
    liveUrl: null,
    demoUrl: null,
    metric: "Stop < 100 ms · 12,000-token budget · 73 tests",
    versions: null,
    trace: [
      {
        step: "plan",
        detail: "Run state machine enforces 12,000-token context budget via local MCP Streamable HTTP server.",
      },
      {
        step: "tool",
        detail: "Agent proposes workspace edit through path-guard sandbox and atomic per-file edit queue.",
      },
      {
        step: "fail",
        detail: "Developer rejects diff or triggers Stop (< 100 ms cancellation).",
      },
      {
        step: "rewind",
        detail: "Byte-for-byte undo store restores prior file contents with zero partial writes.",
      },
      {
        step: "verified",
        detail: "Approved diff applied cleanly in VS Code native diff editor.",
      },
    ],
    dossierMd: null,
    images: [],
    githubRepo: "Dev-43/forgetrail",
    sortWeight: 95,
    published: true,
  },
  {
    id: "proj-crosscheck",
    slug: "crosscheck",
    title: "CrossCheck: AI Agent Verification & Reputation",
    tier: "flagship",
    status: "HackathonEntry",
    startDate: "[BLANK: startDate]",
    endDate: null,
    tags: ["agents", "security", "backend", "hackathon"],
    summary:
      "Solo prototype from Monad Blitz Pune V2 using a hardened Docker sandbox to run and verify untrusted agent behavior with ERC-8004 reputation and x402 settlement.",
    problem: "[BLANK: problem statement in owner words]",
    approach:
      "Hardened Docker sandbox to safely execute and verify untrusted AI agent behavior, paired with on-chain reputation scoring (ERC-8004) and agent-to-agent payment settlement (x402).",
    result: "Working prototype built solo at Monad Blitz Pune V2.",
    stack: [
      "TypeScript",
      "Python",
      "agentic workflows",
      "Docker",
      "Docker sandboxing",
      "ERC-8004",
      "x402",
    ],
    sourceUrl: "https://github.com/Dev-43/monad-blitz-pune",
    liveUrl: null,
    demoUrl: null,
    metric: null,
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: "Dev-43/monad-blitz-pune",
    sortWeight: 90,
    published: true,
  },
  {
    id: "proj-dsa-tracker",
    slug: "dsa-tracker",
    title: "DSA Tracker: Competitive Programming Leaderboard",
    tier: "mission",
    status: "Shipped",
    startDate: "[BLANK: startDate]",
    endDate: null,
    tags: ["full-stack", "backend", "security"],
    summary:
      "Invite-only competitive programming platform syncing LeetCode and Codeforces stats daily into a weighted leaderboard with streaks, heatmap, and TOTP + WebAuthn auth.",
    problem: null,
    approach:
      "Daily Vercel Cron sync of LeetCode and Codeforces statistics, weighted scoring, activity heatmap, and passwordless authentication using TOTP, backup codes, and WebAuthn passkeys.",
    result: "Built and deployed solo.",
    stack: [
      "TypeScript",
      "SQL",
      "Next.js (App Router)",
      "React",
      "Tailwind CSS",
      "Prisma",
      "PostgreSQL",
      "REST APIs",
      "Vercel",
      "TOTP / WebAuthn auth",
    ],
    sourceUrl: "https://github.com/Dev-43/DSA_Tracker",
    liveUrl: null,
    demoUrl: null,
    metric: "Daily cron sync · TOTP + WebAuthn passkeys",
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: "Dev-43/DSA_Tracker",
    sortWeight: 85,
    published: true,
  },
  {
    id: "proj-aerothon-2026",
    slug: "aerothon-2026",
    title: "Aerothon 2026 RL System",
    tier: "mission",
    status: "HackathonEntry",
    startDate: "2026",
    endDate: "2026",
    tags: ["agents", "hackathon"],
    summary:
      "Reinforcement learning integration and final system build for Aerothon 2026 (HAL × IIT Indore National Finals).",
    problem: null,
    approach:
      "Owned the final build in a team of 3: integrated reinforcement learning components, stabilized the system, wrote the technical report, and led the final presentation.",
    result: "Aerothon 2026 HAL × IIT Indore National Finalist.",
    stack: ["Python"],
    sourceUrl: "https://github.com/Dev-43/IIT_HAl",
    liveUrl: null,
    demoUrl: null,
    metric: "National Finalist (HAL × IIT Indore)",
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: "Dev-43/IIT_HAl",
    sortWeight: 80,
    published: true,
  },
  {
    id: "proj-behaviorshield",
    slug: "behaviorshield",
    title: "BehaviorShield",
    tier: "training",
    status: "Learning",
    startDate: "[BLANK: startDate]",
    endDate: null,
    tags: ["security"],
    summary:
      "Behavioral-analysis malware detector accompanied by an IEEE-formatted paper.",
    problem: null,
    approach: null,
    result: "IEEE-formatted research paper and behavioral malware detection build.",
    stack: ["Python", "behavioral threat detection"],
    sourceUrl: null,
    liveUrl: null,
    demoUrl: null,
    metric: null,
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: null,
    sortWeight: 60,
    published: true,
  },
  {
    id: "proj-securevault",
    slug: "securevault",
    title: "SecureVault",
    tier: "training",
    status: "Learning",
    startDate: "[BLANK: startDate]",
    endDate: null,
    tags: ["security", "backend"],
    summary:
      "Java Swing password manager with BCrypt hashing, AES-128 encryption, JDBC persistence, and OTP email verification.",
    problem: null,
    approach: null,
    result: null,
    stack: ["Java", "SQL", "BCrypt", "AES"],
    sourceUrl: null,
    liveUrl: null,
    demoUrl: null,
    metric: null,
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: null,
    sortWeight: 55,
    published: true,
  },
  {
    id: "proj-vismark",
    slug: "vismark",
    title: "VisMark",
    tier: "training",
    status: "Prototype",
    startDate: "[BLANK: confirm]",
    endDate: null,
    tags: [],
    summary: "[BLANK: confirm project details and tier]",
    problem: null,
    approach: null,
    result: null,
    stack: [],
    sourceUrl: null,
    liveUrl: null,
    demoUrl: null,
    metric: null,
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: null,
    sortWeight: 30,
    published: false,
  },
  {
    id: "proj-mira",
    slug: "mira",
    title: "MIRA",
    tier: "training",
    status: "Prototype",
    startDate: "[BLANK: confirm]",
    endDate: null,
    tags: [],
    summary: "[BLANK: confirm project details and tier]",
    problem: null,
    approach: null,
    result: null,
    stack: [],
    sourceUrl: null,
    liveUrl: null,
    demoUrl: null,
    metric: null,
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: null,
    sortWeight: 25,
    published: false,
  },
  {
    id: "proj-trusthire",
    slug: "trusthire",
    title: "TrustHire",
    tier: "training",
    status: "Prototype",
    startDate: "[BLANK: confirm]",
    endDate: null,
    tags: [],
    summary: "[BLANK: confirm project details and tier]",
    problem: null,
    approach: null,
    result: null,
    stack: [],
    sourceUrl: null,
    liveUrl: null,
    demoUrl: null,
    metric: null,
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: null,
    sortWeight: 20,
    published: false,
  },
  {
    id: "proj-skillbridge",
    slug: "skillbridge",
    title: "SkillBridge",
    tier: "training",
    status: "Prototype",
    startDate: "[BLANK: confirm]",
    endDate: null,
    tags: [],
    summary: "[BLANK: confirm project details and tier]",
    problem: null,
    approach: null,
    result: null,
    stack: [],
    sourceUrl: null,
    liveUrl: null,
    demoUrl: null,
    metric: null,
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: null,
    sortWeight: 15,
    published: false,
  },
  {
    id: "proj-ieee-synapse-2026",
    slug: "ieee-synapse-2026",
    title: "IEEE SYNAPSE 2026 Site",
    tier: "training",
    status: "Shipped",
    startDate: "2026",
    endDate: null,
    tags: ["college", "full-stack"],
    summary: "[BLANK: confirm IEEE SYNAPSE 2026 event website details]",
    problem: null,
    approach: null,
    result: null,
    stack: [],
    sourceUrl: null,
    liveUrl: null,
    demoUrl: null,
    metric: null,
    versions: null,
    trace: null,
    dossierMd: null,
    images: [],
    githubRepo: null,
    sortWeight: 10,
    published: false,
  },
];

export const SEED_HACKATHONS: SeedHackathon[] = [
  {
    id: "hack-aerothon-2026",
    event: "Aerothon 2026",
    organiser: "HAL × IIT Indore",
    date: "2026",
    projectId: "proj-aerothon-2026",
    result: "National Finalist",
    crew: ["Team of 3 — [BLANK: teammate names]"],
    proofUrl: "https://github.com/Dev-43/IIT_HAl",
    published: true,
  },
  {
    id: "hack-forgeathon",
    event: "Techfest Forge-a-thon",
    organiser: "IIT Bombay",
    date: "[BLANK: date]",
    projectId: "proj-forgetrail",
    result: "[BLANK: result]",
    crew: ["4-person team — [BLANK: teammate names]"],
    proofUrl: "https://github.com/Dev-43/forgetrail",
    published: true,
  },
  {
    id: "hack-monad-blitz-pune-v2",
    event: "Monad Blitz Pune V2",
    organiser: "Monad",
    date: "[BLANK: date]",
    projectId: "proj-crosscheck",
    result: "Solo prototype — [BLANK: result]",
    crew: ["Solo"],
    proofUrl: "https://github.com/Dev-43/monad-blitz-pune",
    published: true,
  },
  {
    id: "hack-paypal",
    event: "[BLANK: PayPal Hackathon]",
    organiser: "PayPal",
    date: "[BLANK: date]",
    projectId: null,
    result: "[BLANK: confirm]",
    crew: [],
    proofUrl: null,
    published: false,
  },
  {
    id: "hack-firebase",
    event: "[BLANK: Firebase Hackathon]",
    organiser: "Firebase",
    date: "[BLANK: date]",
    projectId: null,
    result: "[BLANK: confirm]",
    crew: [],
    proofUrl: null,
    published: false,
  },
  {
    id: "hack-nebius-nvidia",
    event: "[BLANK: Nebius × NVIDIA Hackathon]",
    organiser: "Nebius × NVIDIA",
    date: "[BLANK: date]",
    projectId: null,
    result: "[BLANK: confirm]",
    crew: [],
    proofUrl: null,
    published: false,
  },
  {
    id: "hack-amazon",
    event: "[BLANK: Amazon Hackathon]",
    organiser: "Amazon",
    date: "[BLANK: date]",
    projectId: null,
    result: "[BLANK: confirm]",
    crew: [],
    proofUrl: null,
    published: false,
  },
];

export const SEED_TIMELINE: SeedTimelineItem[] = [
  {
    id: "tl-btech",
    date: "2024 – 2028 (expected)",
    title: "B.Tech, Computer Engineering — AISSMS IOIT, Pune",
    kind: "education",
    body: "CGPA: 8.97 (up to Second Year).",
    published: true,
  },
  {
    id: "tl-ieee-sec",
    date: "Present",
    title: "Technical Secretary — IEEE AISSMS IOIT Student Branch",
    kind: "leadership",
    body: "Lead technical work for the branch, including the college-level hackathon (event website and sponsor outreach).",
    published: true,
  },
  {
    id: "tl-gdgoc",
    date: "Present",
    title: "Organizer — Google Developer Groups on Campus (GDGoC), AISSMS IOIT",
    kind: "leadership",
    body: null,
    published: true,
  },
  {
    id: "tl-aicte-aiml",
    date: "[BLANK: year]",
    title: "AICTE–EduSkills Google AI-ML Virtual Internship",
    kind: "milestone",
    body: "Completed 10-week virtual internship program.",
    published: true,
  },
];

export const SEED_SKILLS: SeedSkill[] = [
  // Languages
  {
    id: "skill-python",
    name: "Python",
    group: "Languages",
    projectIds: [
      "proj-nexus",
      "proj-crosscheck",
      "proj-aerothon-2026",
      "proj-behaviorshield",
    ],
  },
  { id: "skill-c", name: "C", group: "Languages", projectIds: [] },
  { id: "skill-cpp", name: "C++", group: "Languages", projectIds: [] },
  {
    id: "skill-java",
    name: "Java",
    group: "Languages",
    projectIds: ["proj-securevault"],
  },
  {
    id: "skill-typescript",
    name: "TypeScript",
    group: "Languages",
    projectIds: [
      "proj-nexus",
      "proj-forgetrail",
      "proj-crosscheck",
      "proj-dsa-tracker",
    ],
  },
  {
    id: "skill-sql",
    name: "SQL",
    group: "Languages",
    projectIds: ["proj-nexus", "proj-dsa-tracker", "proj-securevault"],
  },

  // AI / LLM
  {
    id: "skill-langgraph",
    name: "LangGraph",
    group: "AI",
    projectIds: ["proj-nexus"],
  },
  {
    id: "skill-langchain",
    name: "LangChain",
    group: "AI",
    projectIds: ["proj-nexus"],
  },
  {
    id: "skill-agentic-workflows",
    name: "Agentic workflows",
    group: "AI",
    projectIds: ["proj-nexus", "proj-forgetrail", "proj-crosscheck"],
  },
  {
    id: "skill-mcp",
    name: "MCP (Model Context Protocol)",
    group: "AI",
    projectIds: ["proj-forgetrail"],
  },
  { id: "skill-rag", name: "RAG fundamentals", group: "AI", projectIds: [] },
  {
    id: "skill-pydantic",
    name: "Pydantic structured output",
    group: "AI",
    projectIds: ["proj-nexus"],
  },
  {
    id: "skill-multi-model-routing",
    name: "Multi-model routing",
    group: "AI",
    projectIds: ["proj-nexus", "proj-forgetrail"],
  },
  {
    id: "skill-prompt-engineering",
    name: "Prompt engineering",
    group: "AI",
    projectIds: ["proj-nexus", "proj-forgetrail"],
  },

  // Backend & Infra
  {
    id: "skill-fastapi",
    name: "FastAPI",
    group: "Backend",
    projectIds: ["proj-nexus"],
  },
  {
    id: "skill-nodejs",
    name: "Node.js",
    group: "Backend",
    projectIds: ["proj-forgetrail", "proj-dsa-tracker"],
  },
  {
    id: "skill-rest-apis",
    name: "REST APIs",
    group: "Backend",
    projectIds: ["proj-nexus", "proj-dsa-tracker"],
  },
  {
    id: "skill-postgresql",
    name: "PostgreSQL",
    group: "Backend",
    projectIds: ["proj-nexus", "proj-dsa-tracker"],
  },
  {
    id: "skill-prisma",
    name: "Prisma",
    group: "Backend",
    projectIds: ["proj-dsa-tracker"],
  },
  { id: "skill-redis", name: "Redis", group: "Backend", projectIds: [] },
  {
    id: "skill-docker",
    name: "Docker",
    group: "Backend",
    projectIds: ["proj-crosscheck"],
  },
  {
    id: "skill-supabase",
    name: "Supabase (Auth, RLS)",
    group: "Backend",
    projectIds: ["proj-nexus"],
  },
  {
    id: "skill-sse",
    name: "SSE streaming",
    group: "Backend",
    projectIds: ["proj-nexus"],
  },
  {
    id: "skill-rate-limiting",
    name: "Rate limiting",
    group: "Backend",
    projectIds: ["proj-nexus"],
  },

  // Frontend & Tools
  {
    id: "skill-nextjs",
    name: "Next.js (App Router)",
    group: "Frontend",
    projectIds: ["proj-nexus", "proj-dsa-tracker"],
  },
  {
    id: "skill-react",
    name: "React",
    group: "Frontend",
    projectIds: ["proj-nexus", "proj-dsa-tracker"],
  },
  {
    id: "skill-tailwind",
    name: "Tailwind CSS",
    group: "Frontend",
    projectIds: ["proj-nexus", "proj-dsa-tracker"],
  },
  {
    id: "skill-vscode-api",
    name: "VS Code Extension API",
    group: "Frontend",
    projectIds: ["proj-forgetrail"],
  },
  {
    id: "skill-git",
    name: "Git",
    group: "Frontend",
    projectIds: [
      "proj-nexus",
      "proj-forgetrail",
      "proj-crosscheck",
      "proj-dsa-tracker",
    ],
  },
  {
    id: "skill-vercel",
    name: "Vercel",
    group: "Frontend",
    projectIds: ["proj-nexus", "proj-dsa-tracker"],
  },
  {
    id: "skill-render",
    name: "Render",
    group: "Frontend",
    projectIds: ["proj-nexus"],
  },

  // Security
  {
    id: "skill-docker-sandboxing",
    name: "Docker sandboxing",
    group: "Security",
    projectIds: ["proj-crosscheck"],
  },
  {
    id: "skill-totp-webauthn",
    name: "TOTP / WebAuthn auth",
    group: "Security",
    projectIds: ["proj-dsa-tracker"],
  },
  {
    id: "skill-bcrypt",
    name: "BCrypt",
    group: "Security",
    projectIds: ["proj-securevault"],
  },
  {
    id: "skill-aes",
    name: "AES",
    group: "Security",
    projectIds: ["proj-securevault"],
  },
  {
    id: "skill-behavioral-threat",
    name: "Behavioral threat detection",
    group: "Security",
    projectIds: ["proj-behaviorshield"],
  },
];

export const SEED_WRITEUPS: SeedWriteup[] = [
  {
    id: "writeup-placeholder-1",
    slug: "agent-reliability-decisions",
    title: "[BLANK: How I Think write-up 1]",
    bodyMd: "[BLANK: owner writes decision / failure write-up in own words]",
    published: false,
    order: 1,
  },
];

export const SEED_GITHUB_SNAPSHOT: SeedGithubSnapshot = {
  id: "singleton",
  contributions: [],
  totalYear: 0,
  streak: 0,
  fetchedAt: "2026-01-01T00:00:00.000Z",
};

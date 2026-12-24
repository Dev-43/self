import { resolveSafeUrl } from "@/lib/urls";

export interface ContributionDay {
  date: string;
  count: number;
}

export interface ParsedGithubRepo {
  id: string;
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  pushedAt: string;
  createdAt: string;
  url: string;
}

export interface ParsedGithubSignal {
  contributions: ContributionDay[];
  totalYear: number;
  streak: number;
  repos: ParsedGithubRepo[];
}

export const GITHUB_SIGNAL_QUERY = `
  query GithubSignal($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
      repositories(
        first: 100
        ownerAffiliations: OWNER
        privacy: PUBLIC
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes {
          id
          name
          description
          stargazerCount
          pushedAt
          createdAt
          url
          primaryLanguage {
            name
          }
        }
      }
    }
  }
`;

export function computeContributionStreak(
  days: readonly ContributionDay[],
): number {
  if (days.length === 0) return 0;

  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let idx = sorted.length - 1;

  // If the current calendar day has 0 commits so far, check from yesterday
  if (sorted[idx].count === 0) {
    idx -= 1;
  }

  let streak = 0;
  while (idx >= 0 && sorted[idx].count > 0) {
    streak += 1;
    idx -= 1;
  }

  return streak;
}

export function parse(payload: unknown): ParsedGithubSignal {
  if (!payload || typeof payload !== "object") {
    throw new Error("Invalid GitHub GraphQL response payload");
  }

  const root = payload as Record<string, unknown>;
  if (Array.isArray(root.errors) && root.errors.length > 0) {
    const first = root.errors[0] as Record<string, unknown> | undefined;
    const message =
      typeof first?.message === "string"
        ? first.message
        : "GitHub GraphQL query returned errors";
    throw new Error(message);
  }

  const data = root.data as Record<string, unknown> | undefined;
  const user = data?.user as Record<string, unknown> | undefined;
  if (!user) {
    throw new Error("GitHub user not found in GraphQL response");
  }

  const collection = user.contributionsCollection as
    | Record<string, unknown>
    | undefined;
  const calendar = collection?.contributionCalendar as
    | Record<string, unknown>
    | undefined;

  if (!calendar) {
    throw new Error("Missing contributionCalendar in GitHub response");
  }

  const totalYear =
    typeof calendar.totalContributions === "number" &&
    Number.isFinite(calendar.totalContributions)
      ? Math.max(0, Math.floor(calendar.totalContributions))
      : 0;

  const rawWeeks = Array.isArray(calendar.weeks) ? calendar.weeks : [];
  const contributions: ContributionDay[] = [];

  for (const week of rawWeeks) {
    if (!week || typeof week !== "object") continue;
    const rawDays = (week as Record<string, unknown>).contributionDays;
    if (!Array.isArray(rawDays)) continue;

    for (const day of rawDays) {
      if (!day || typeof day !== "object") continue;
      const d = day as Record<string, unknown>;
      const date = typeof d.date === "string" ? d.date : "";
      const count =
        typeof d.contributionCount === "number" &&
        Number.isFinite(d.contributionCount)
          ? Math.max(0, Math.floor(d.contributionCount))
          : 0;

      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        contributions.push({ date, count });
      }
    }
  }

  contributions.sort((a, b) => a.date.localeCompare(b.date));
  const streak = computeContributionStreak(contributions);

  const repoConn = user.repositories as Record<string, unknown> | undefined;
  const rawNodes = Array.isArray(repoConn?.nodes) ? repoConn.nodes : [];
  const repos: ParsedGithubRepo[] = [];

  for (const node of rawNodes) {
    if (!node || typeof node !== "object") continue;
    const r = node as Record<string, unknown>;
    const id = typeof r.id === "string" ? r.id.trim() : "";
    const name = typeof r.name === "string" ? r.name.trim() : "";
    const safeUrl =
      typeof r.url === "string" ? resolveSafeUrl(r.url)?.href ?? null : null;
    const pushedAt =
      typeof r.pushedAt === "string" && !Number.isNaN(Date.parse(r.pushedAt))
        ? new Date(r.pushedAt).toISOString()
        : null;
    const createdAt =
      typeof r.createdAt === "string" && !Number.isNaN(Date.parse(r.createdAt))
        ? new Date(r.createdAt).toISOString()
        : null;

    if (!id || !name || !safeUrl || !pushedAt || !createdAt) {
      continue;
    }

    const langObj = r.primaryLanguage as Record<string, unknown> | null;
    const language =
      langObj && typeof langObj.name === "string" ? langObj.name : null;

    repos.push({
      id,
      name,
      description:
        typeof r.description === "string" && r.description.trim().length > 0
          ? r.description.trim()
          : null,
      language,
      stars:
        typeof r.stargazerCount === "number" &&
        Number.isFinite(r.stargazerCount)
          ? Math.max(0, Math.floor(r.stargazerCount))
          : 0,
      pushedAt,
      createdAt,
      url: safeUrl,
    });
  }

  return {
    contributions,
    totalYear,
    streak,
    repos,
  };
}

export async function fetchGithubSignal(options?: {
  token?: string;
  username?: string;
}): Promise<ParsedGithubSignal> {
  const token = (options?.token ?? process.env.GITHUB_TOKEN ?? "").trim();
  const username = (
    options?.username ??
    process.env.GITHUB_USERNAME ??
    "Dev-43"
  ).trim();

  if (!token) {
    throw new Error("GITHUB_TOKEN is not configured");
  }

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "devesh-portfolio-sync",
    },
    body: JSON.stringify({
      query: GITHUB_SIGNAL_QUERY,
      variables: { login: username },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  }

  const json: unknown = await response.json();
  return parse(json);
}

import { registry, type SeedHook } from "@/data/hooks";

export type HookCategory =
  | "Formatting"
  | "Testing"
  | "Notifications"
  | "Security"
  | "Logging"
  | "Git"
  | "Workflow";

export type Hook = {
  id: string;
  name: string;
  category: HookCategory;
  description: string;
  repo: string;
  htmlUrl?: string;
  stars?: number;
  owner?: string;
  ownerAvatarUrl?: string;
};

type GitHubRepo = {
  html_url: string;
  description: string | null;
  stargazers_count: number;
  owner: { login: string; avatar_url: string };
};

async function fetchRepo(repo: string): Promise<Partial<Hook>> {
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`https://api.github.com/repos/${repo}`, {
    headers,
    next: { revalidate: 3600 },
  });

  if (!res.ok) return {};

  const data: GitHubRepo = await res.json();
  return {
    htmlUrl: data.html_url,
    stars: data.stargazers_count,
    owner: data.owner.login,
    ownerAvatarUrl: data.owner.avatar_url,
    ...(data.description ? { description: data.description } : {}),
  };
}

async function enrichSeed(seed: SeedHook): Promise<Hook> {
  try {
    const github = await fetchRepo(seed.repo);
    return {
      ...seed,
      description: seed.description || github.description || "",
      htmlUrl: github.htmlUrl,
      stars: github.stars,
      owner: github.owner,
      ownerAvatarUrl: github.ownerAvatarUrl,
    };
  } catch {
    return { ...seed };
  }
}

export async function getHooks(): Promise<Hook[]> {
  const results = await Promise.allSettled(registry.map(enrichSeed));
  return results.map((result, i) =>
    result.status === "fulfilled" ? result.value : { ...registry[i] }
  );
}

import type { HookCategory } from "@/lib/github";

export type SeedHook = {
  id: string;
  name: string;
  category: HookCategory;
  repo: string;
  description: string;
};

export const registry: SeedHook[] = [
  {
    id: "claude-code-hooks-mastery",
    name: "Claude Code Hooks Mastery",
    category: "Workflow",
    repo: "disler/claude-code-hooks-mastery",
    description:
      "Reference implementation covering the full Claude Code hook lifecycle with practical examples.",
  },
  {
    id: "awesome-claude-code",
    name: "Awesome Claude Code",
    category: "Workflow",
    repo: "pascalporedda/awesome-claude-code",
    description:
      "Community-curated list of Claude Code hooks, tools, and resources.",
  },
  {
    id: "ntfy-notification-hook",
    name: "Ntfy Notification Hook",
    category: "Notifications",
    repo: "AurimarL/claude-code-ntfy-hook",
    description:
      "Push notifications via ntfy.sh whenever Claude Code stops or needs your attention.",
  },
  {
    id: "git-auto-commit",
    name: "Git Auto Commit",
    category: "Git",
    repo: "punkpeye/claude-code-git-auto-commit",
    description:
      "Automatically stage and commit changes at the end of successful Claude Code sessions.",
  },
  {
    id: "prettier-format-hook",
    name: "Prettier Format Hook",
    category: "Formatting",
    repo: "nicholasgasior/claude-code-prettier-hook",
    description:
      "Run Prettier on modified files automatically after every PostToolUse event.",
  },
  {
    id: "dangerous-command-blocker",
    name: "Dangerous Command Blocker",
    category: "Security",
    repo: "mherod/claude-code-safe-hooks",
    description:
      "Intercept and block potentially destructive shell commands before they execute.",
  },
  {
    id: "session-audit-logger",
    name: "Session Audit Logger",
    category: "Logging",
    repo: "cgauthier/claude-code-audit-logger",
    description:
      "Persist a structured audit trail of every tool call to disk for later review.",
  },
  {
    id: "jest-test-runner",
    name: "Jest Test Runner",
    category: "Testing",
    repo: "lirantal/claude-code-test-hooks",
    description:
      "Automatically run the Jest test suite after Claude Code modifies source files.",
  },
];

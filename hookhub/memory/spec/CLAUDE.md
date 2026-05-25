# HookHub — MVP Specification

## Overview

**HookHub** is a website where people can browse cool, open-source **Claude Code hooks**.

A *Claude Code hook* is a user-defined handler that runs at a point in Claude Code's lifecycle — events like `PreToolUse`, `PostToolUse`, `Stop`, `Notification`, `SessionStart`, and `UserPromptSubmit` — configured in `.claude/settings.json`. People publish their hooks in public GitHub repositories and curate them in lists like `awesome-claude-code`. HookHub gathers these into one browsable grid.

This document specifies the **MVP**: the smallest thing that displays hooks usefully.

## MVP Scope

### In scope
- A single home page (`/`) that renders a **responsive grid of hook cards**.
- Each card shows the hook's **name**, **category**, **description**, and a **link to its GitHub repo**.
- Hook metadata (description, stars, owner) is fetched **live from the GitHub API**.
- Dark-mode-aware styling using the existing Tailwind v4 + Geist setup.

### Out of scope (fast-follows, not now)
- Search and category filtering.
- Hook detail pages.
- A submission / "add your hook" flow (PRs, forms, auth).
- Pagination or infinite scroll.
- Any database or persistence layer.

## Data Model

A hook combines **curated** fields (what HookHub maintains) with fields **enriched from GitHub** at fetch time.

```ts
type HookCategory =
  | "Formatting"
  | "Testing"
  | "Notifications"
  | "Security"
  | "Logging"
  | "Git"
  | "Workflow";

type Hook = {
  id: string;            // stable slug, e.g. "auto-format-on-save"
  name: string;          // display name
  category: HookCategory;
  description: string;   // curated blurb; falls back to the GitHub repo description
  repo: string;          // "owner/name"

  // enriched from the GitHub API (optional — absent if the fetch fails):
  htmlUrl?: string;      // canonical link to the repo
  stars?: number;
  owner?: string;
  ownerAvatarUrl?: string;
};
```

## Hook Registry

HookHub keeps a small **curated seed list** of the fields GitHub can't infer — name, category, and the `owner/name` repo slug — in `src/data/hooks.ts`. Everything else (description fallback, stars, owner avatar, canonical URL) comes from GitHub.

Seed the registry with a handful of real, well-known hooks to start, for example:
- `disler/claude-code-hooks-mastery`
- `pascalporedda/awesome-claude-code`

```ts
// src/data/hooks.ts
export const registry: Array<Pick<Hook, "id" | "name" | "category" | "repo" | "description">> = [
  {
    id: "claude-code-hooks-mastery",
    name: "Claude Code Hooks Mastery",
    category: "Workflow",
    repo: "disler/claude-code-hooks-mastery",
    description: "Reference implementation covering the full hook lifecycle.",
  },
  // ...more
];
```

## GitHub Integration

This is the core of the MVP.

- **What:** for each registered hook, fetch `https://api.github.com/repos/{owner}/{repo}` to get `description`, `stargazers_count`, `owner.login`, `owner.avatar_url`, and `html_url`.
- **Where:** fetching runs **server-side only** — in an async Server Component or a server lib function. Tokens never reach the browser.
- **Parallel:** fetch all registered repos concurrently with `Promise.all`.
- **Auth:** read an optional `GITHUB_TOKEN` from `process.env` (server-side). When present, send it as a `Bearer` token to raise the rate limit from 60 req/hr (unauthenticated) to 5000 req/hr. The app must work without a token for local dev.
- **Caching:** cache the GitHub responses with time-based revalidation (~1 hour) so the grid isn't re-fetched on every request and rate limits aren't hit.
  - ⚠️ **Confirm the exact Next.js 16 caching / `revalidate` API from `hookhub/node_modules/next/dist/docs/` before implementing** — per `hookhub/AGENTS.md`, Next.js 16 has breaking changes vs. older training data.
- **Error handling:** if a repo fetch fails (rate limit, 404, network), fall back to the curated seed `description` and omit the enriched fields. The page must **always render the full grid** — a single failed fetch must never crash the page or drop a card.

## Pages & Components

Planned file layout for the build (all under `hookhub/src/`):

| File | Responsibility |
|------|----------------|
| `app/page.tsx` | Async Server Component. Calls `getHooks()`, renders `<HookGrid>`. Replaces the current boilerplate. |
| `app/layout.tsx` | Update `metadata` title/description to HookHub. |
| `lib/github.ts` | `Hook`/`HookCategory` types, `getHooks()` (fetch + enrich + error fallback), token + caching logic. |
| `data/hooks.ts` | The curated registry seed. |
| `components/HookGrid.tsx` | Responsive Tailwind grid: 1 column on mobile → 2 → 3 on desktop. |
| `components/HookCard.tsx` | One card: name, category badge, description, "View repo →" link, optional star count + owner avatar. |

## Styling

Reuse what the scaffold already provides — no new styling system.
- Tailwind CSS v4 (`@import "tailwindcss"` in `globals.css`).
- Geist Sans / Geist Mono fonts (already wired in `layout.tsx`).
- `--background` / `--foreground` tokens with `prefers-color-scheme` dark mode (already in `globals.css`).
- **Card:** rounded border, subtle hover (e.g. border/shadow change), comfortable padding.
- **Category badge:** small pill using the foreground/background tokens.

## Implementation Verification

When the MVP is built:
1. `cd hookhub && npm run dev`, open `http://localhost:3000`, and confirm the grid renders with **live GitHub data** — real descriptions and star counts populate the cards.
2. Confirm **graceful fallback**: temporarily point one registry entry at a non-existent repo and verify that card still renders from seed data while the rest of the grid is unaffected.
3. `npm run build` and `npm run lint` both pass.

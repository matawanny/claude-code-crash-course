# HookHub — MVP Specification

## 1. Overview

**HookHub** is a static, display-only catalog of open-source Claude Code hooks published in public GitHub repositories. Its single job is to make hooks *discoverable*: a visitor lands on the home page, scans a grid of hook projects, and clicks through to the repository that implements them.

A Claude Code hook is a user-defined handler — a shell command, HTTP endpoint, MCP tool, prompt, or subagent — registered in `settings.json` under a lifecycle event such as `PreToolUse` or `Stop`, and executed deterministically by Claude Code when that event fires. Developers use hooks to enforce security policy, auto-format edited files, log activity, and send notifications. HookHub catalogs the repositories where those implementations live; it does not host, execute, or install hook code.

**Status of this document:** it describes the MVP and is the reference the current implementation is checked against. Section 7 marks the one place where the shipped code does not yet meet this spec.

---

## 2. MVP scope

### In scope

- Browse every catalogued hook project in a responsive card grid.
- A **Featured** section rendered above the full list.
- Per-card display of: name, description, category badge, primary language, hook lifecycle events implemented, author, star count.
- Outbound link from each card to its GitHub repository.
- Client-side search over the catalog (see §7).
- Light and dark theming, driven by the visitor's OS preference.
- Responsive layout: 1 column mobile, 2 tablet, 3 desktop.

### Out of scope

Deliberately excluded from the MVP. Do not build these without a scope change:

- User accounts, authentication, profiles.
- Hook submission forms or any write path.
- Ratings, reviews, comments, discussions.
- Per-hook detail pages or any route beyond `/`.
- Any backend, database, or API route.
- Live GitHub API calls at request time.
- Install/copy-config flows, hook execution, or sandboxed previews.
- Usage analytics.

---

## 3. Data model

`src/types/hook.ts` is the source of truth in code; this section is the spec it must satisfy.

```ts
export interface Hook {
  id: string;              // Unique slug; conventionally the repository name
  name: string;            // Display name
  category: HookCategory;  // Exactly one
  description: string;     // ≤160 characters — the card clamps to 2 lines
  githubUrl: string;       // Full https://github.com/<owner>/<repo> URL
  author: string;          // GitHub owner (user or org), must match githubUrl
  stars?: number;          // Manually cached snapshot; not live
  language: string;        // Primary language
  hookTypes: HookType[];   // Lifecycle events the project implements
  lastUpdated?: Date;      // Optional; unused in MVP rendering
  featured?: boolean;      // Curated — promotes into the Featured section
}
```

### Categories

Eight values, unchanged from the implementation. `HookCard`'s `categoryStyles` map is keyed off these, so they may not be renamed without updating that map.

```ts
export enum HookCategory {
  MONITORING  = "Monitoring & Observability",
  SECURITY    = "Security & Validation",
  WORKFLOW    = "Workflow Automation",
  TESTING     = "Testing & Quality",
  INTEGRATION = "External Integration",
  UTILITY     = "Utilities & Helpers",
  LEARNING    = "Learning & Examples",
  TEAM        = "Team Collaboration",
}
```

### Hook lifecycle events

Values must be **real Claude Code events**, spelled exactly as the runtime spells them. The set below covers the events community hook projects actually implement; the full event list is in the [hooks reference](https://code.claude.com/docs/en/hooks).

```ts
export enum HookType {
  PRE_TOOL_USE       = "PreToolUse",
  POST_TOOL_USE      = "PostToolUse",
  USER_PROMPT_SUBMIT = "UserPromptSubmit",
  SESSION_START      = "SessionStart",
  SESSION_END        = "SessionEnd",
  STOP               = "Stop",
  SUBAGENT_START     = "SubagentStart",
  SUBAGENT_STOP      = "SubagentStop",
  NOTIFICATION       = "Notification",
  PRE_COMPACT        = "PreCompact",
  PERMISSION_REQUEST = "PermissionRequest",
  FILE_CHANGED       = "FileChanged",
}
```

> **Correction required.** The shipped enum contains `SUBAGENT_STREAM = "SubagentStream"`, which is not a Claude Code event and never has been. Adopting this spec means deleting that member from `src/types/hook.ts` and removing `"SUBAGENT_STREAM"` from the `hookTypes` array of the entries in `src/data/hooks.json` that reference it (`claude-code-hooks-mastery`, `claude-code-hooks-multi-agent-observability`, `monitoring-dashboard`).

Adding a new member to this enum is only valid if the value appears in the official hooks documentation.

---

## 4. Catalog rules

The catalog is a hand-edited JSON file at `src/data/hooks.json`, shaped as a single top-level `hooks` array of `Hook` objects. There is no CMS, no API, and no build step that mutates it — adding a hook means editing this file and committing.

Every entry must satisfy:

1. **`githubUrl` resolves to a real, public repository.** Verify with a request before adding (`curl -s -o /dev/null -w "%{http_code}" -L <url>` must return `200`). This is the rule the current catalog most badly violates.
2. **`author` matches the repository owner** in `githubUrl`.
3. **`hookTypes` reflects events the repository actually implements** — read its `settings.json` / `hooks/` directory, don't guess from the description.
4. **`stars` is a manually captured snapshot.** It will drift. It is an ordering and credibility signal, not a live figure. Omit it rather than invent it.
5. **`description` is ≤160 characters** and describes what the hooks *do*, not what the project aspires to.
6. **`id` is unique** across the array.

### Known-bad entries

Nine of the eighteen entries currently in `hooks.json` point at repositories that return `404`. They must be removed or replaced with verified projects:

`security-first/claude-security-hooks` · `test-masters/claude-testing-hooks` · `teamwork-ai/claude-team-hooks` · `workflow-pro/claude-orchestrator` · `monitor-claude/dashboard-hooks` · `api-bridge/claude-integrations` · `learn-claude/hook-examples` · `beyondcode/claude-code-hooks-sdk` · `bartolli/typescript-quality-hooks`

### Verified seed catalog

These repositories were confirmed to resolve and are the sanctioned starting set:

| Repository | Suggested category |
|---|---|
| `hesreallyhim/awesome-claude-code` | Learning & Examples |
| `disler/claude-code-hooks-mastery` | Workflow Automation |
| `disler/claude-code-hooks-multi-agent-observability` | Monitoring & Observability |
| `carlrannaberg/claudekit` | Utilities & Helpers |
| `johnlindquist/claude-hooks` | Utilities & Helpers |
| `GowayLee/cchooks` | Utilities & Helpers |
| `pchalasani/claude-code-tools` | Utilities & Helpers |
| `ChrisWiles/claude-code-showcase` | Learning & Examples |
| `luongnv89/claude-howto` | Learning & Examples |
| `diet103/claude-code-infrastructure-showcase` | Workflow Automation |
| `claude-did-this/claude-hub` | External Integration |

Growing past this set is expected — rule 1 governs.

---

## 5. Page layout

One route only: `/`, rendered by `src/app/page.tsx` as a server component that imports `hooks.json` directly. Structure, top to bottom:

1. **Hero** — a single variant from `src/components/heros/` (currently `HeroTerminal`). Structural requirements for hero variants live in `specs/hero.spec.md`.
2. **Sticky header** — `sticky top-0 z-50`, bottom border, translucent backdrop-blurred background. Contains the HookHub mark and wordmark on the left, the search input centered in a `max-w-md` column, and a GitHub icon link on the right.
3. **`Featured` section** — heading with an accent rule; renders hooks where `featured === true`.
4. **`All Hooks` section** — heading with a neutral rule; renders hooks where `featured` is falsy.
5. **Footer** — `src/components/Footer.tsx`.

Both sections use the same grid and the same card component:

- Container: `max-w-6xl mx-auto px-6 lg:px-8`
- Grid: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5`

The featured/regular split is derived from the `featured` boolean at render time; a hook appears in exactly one section. The `Featured` section is omitted entirely when empty.

---

## 6. Card anatomy

`src/components/HookCard.tsx` takes a single `hook: Hook` prop and renders, in order:

- **Header row** — hook name (`h3`), plus a "Featured" pill on the right when `hook.featured`.
- **Description** — 2-line clamp (`line-clamp-2`); overflow is truncated, never wrapped to a third line.
- **Meta row** — category badge (background/text color from the `categoryStyles` map) and a language dot + label (dot color from the `languageColors` map).
- **Event tags** — one monospace pill per entry in `hookTypes`, wrapping. Section is omitted when the array is empty.
- **Footer row** — separated by a top border: author, star count with icon (shown only when `stars` is set), and a "View" link to `githubUrl`.

Rules:

- The GitHub link must carry `target="_blank"` and `rel="noopener noreferrer"`.
- **Adding a new `HookCategory` requires a matching entry in `categoryStyles`; adding a new `language` value requires one in `languageColors`.** Both maps fall back to neutral slate, so a missing entry degrades silently rather than erroring — check the map when adding data.
- The card is a hover-elevated surface, not a link. Only the "View" anchor navigates.

---

## 7. Search behavior

> **This is the one gap between this spec and the shipped code.** The header input in `page.tsx` is currently presentational — it is not wired to any filtering logic.

Required MVP behavior:

- Case-insensitive substring match of the query against `hook.name` and `hook.description`.
- Filters live as the visitor types, with no submit action and no debounce requirement at this catalog size.
- Applies to both the `Featured` and `All Hooks` sections; a section with no surviving matches is hidden.
- When the query matches nothing at all, render an empty state naming the query rather than a blank page.
- Clearing the input restores the full catalog.

Implementing this requires the filtering component to be a client component (`"use client"`), with the hook data passed down from the server component that imports the JSON. Search is not persisted to the URL in the MVP.

---

## 8. Accessibility and theming

### Accessibility

- Target WCAG 2.1 AA.
- **Every icon-only link or button needs an accessible name** (`aria-label`). Several existing icon anchors in `page.tsx` and `HookCard.tsx` lack one; that is a defect, not a pattern — new code must not reproduce it.
- Decorative SVGs get `aria-hidden="true"`.
- The search input needs an associated label or `aria-label`.
- Category badges and language dots must not encode meaning through color alone — each is accompanied by its text label, and must stay that way.
- Cards must be reachable and operable by keyboard, with a visible focus ring on the "View" link.

### Theming

All color is expressed through CSS custom properties defined in `src/app/globals.css` and consumed via Tailwind arbitrary values (`bg-[var(--background)]`). There is no `tailwind.config.*` — Tailwind 4 config lives inline in `globals.css` via `@theme inline`.

| Token | Role |
|---|---|
| `--background` / `--foreground` | Page surface and primary text |
| `--accent` (`#d97757`) | Brand accent; `--accent-hover` for interactive states |
| `--accent-blue`, `--accent-green` | Secondary accents |
| `--slate-light` / `--slate-dark` | Secondary text |
| `--light-gray`, `--mid-gray` | Fills and dividers |
| `--border` | Card and section borders |

Dark mode is a redefinition of these tokens inside `@media (prefers-color-scheme: dark)`. **Never hard-code a color that a token already covers**, and never define a color only inside the dark block.

Animation classes (`animate-fade-in-up`, `animate-slide-in-left`, `animate-float`, `.stagger-1`–`.stagger-6`, and the rest) are hand-written keyframes in `globals.css`. Reuse them; do not add new keyframes for effects the existing set already provides.

---

## 9. Deferred (post-MVP)

Not scheduled, listed so scope boundaries stay explicit:

- Per-hook detail routes (`/hooks/[id]`) with README excerpts and config snippets.
- Faceted filtering by category, language, and hook event; sort by stars / recency / name.
- Live GitHub API sync for `stars` and `lastUpdated`, with build-time or ISR caching.
- Community submission flow (PR-based before anything with a backend).
- Copy-ready `settings.json` snippets per hook.
- SEO metadata, sitemap, and Open Graph cards.

---

## 10. References

- [Claude Code hooks reference](https://code.claude.com/docs/en/hooks) — authoritative list of lifecycle events, matchers, handler types, and exit-code semantics.
- [Claude Code hooks guide](https://docs.anthropic.com/en/docs/claude-code/hooks-guide) — task-oriented introduction.
- [hesreallyhim/awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) — curated index; useful for sourcing catalog entries.
- [disler/claude-code-hooks-mastery](https://github.com/disler/claude-code-hooks-mastery) · [disler/claude-code-hooks-multi-agent-observability](https://github.com/disler/claude-code-hooks-multi-agent-observability)
- [carlrannaberg/claudekit](https://github.com/carlrannaberg/claudekit) · [johnlindquist/claude-hooks](https://github.com/johnlindquist/claude-hooks) · [GowayLee/cchooks](https://github.com/GowayLee/cchooks)
- [pchalasani/claude-code-tools](https://github.com/pchalasani/claude-code-tools) · [ChrisWiles/claude-code-showcase](https://github.com/ChrisWiles/claude-code-showcase) · [luongnv89/claude-howto](https://github.com/luongnv89/claude-howto)
- [diet103/claude-code-infrastructure-showcase](https://github.com/diet103/claude-code-infrastructure-showcase) · [claude-did-this/claude-hub](https://github.com/claude-did-this/claude-hub)

---

## Note on the previous spec

This document supersedes `memory/spec/CLAUDE.md`, which predates the implementation and contains the incorrect `SubagentStream` event. That file should be deleted once this one is accepted, and the two references to its path in `CLAUDE.md` (the Project Overview paragraph and the Repo-Specific Tooling list) repointed at `spec/CLAUDE.md`. Those edits are not part of writing this spec.

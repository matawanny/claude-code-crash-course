# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HookHub is a Next.js 15 (App Router) + TypeScript + Tailwind CSS 4 app for browsing community-shared Claude Code hooks. It is currently a **static, display-only MVP**: no auth, no submissions, no backend — all hook data lives in a local JSON file. See `memory/spec/CLAUDE.md` for the full product spec (data model, MVP scope, roadmap).

## Essential Commands

```bash
npm run dev         # Start development server on http://localhost:3000
npm run build       # Production build
npm run start       # Start production server (after build)
npm run lint        # Run ESLint (eslint-config-next)
```

There is no test framework configured. UI verification is done manually / via Playwright MCP, with screenshots saved to `/memory/screenshots`.

## Architecture

- `src/app/page.tsx` is the entire application: it imports `src/data/hooks.json`, splits hooks into `featured` vs regular, and renders a hero + sticky search header + card grid + footer. There is no routing beyond the single home page.
- **Data flow is one-directional and static**: `src/data/hooks.json` → typed as `Hook[]` via `src/types/hook.ts` → rendered by `HookCard`. To add/edit hooks, edit the JSON directly; there is no CMS or API layer. The search input in the header is currently presentational (not wired to filtering logic).
- `src/types/hook.ts` defines the `Hook` interface plus the `HookCategory` and `HookType` enums (the latter mirrors real Claude Code hook lifecycle events: `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Notification`, `Stop`, `SubagentStop`, etc.). `HookCard.tsx` keys its category badge colors and language dot colors off these enum values via lookup maps — adding a new `HookCategory` or `language` requires updating the corresponding map in `HookCard.tsx`.
- `src/components/heros/` contains multiple parallel implementations of the landing hero (`Hero`, `HeroCentered`, `HeroGradientMesh`, `HeroMinimal`, `HeroParticles`, `HeroTerminal`, `HeroWaveform`). Only one is imported by `page.tsx` at a time (currently `HeroTerminal`). These variants were generated against the spec at `specs/hero.spec.md`, which defines the required structure (background layer, content column, visual column), the Anthropic color palette, and the full set of named animation classes — read it before creating another hero variant so new ones stay structurally consistent with the rest.
- Theming is done entirely through CSS custom properties in `src/app/globals.css` (`--background`, `--foreground`, `--accent`, `--slate-light`, `--border`, etc.), redefined under `@media (prefers-color-scheme: dark)`. Tailwind utility classes reference these via arbitrary values (e.g. `bg-[var(--background)]`) rather than a Tailwind theme config — there is no `tailwind.config.*` file (Tailwind 4 CSS-first config lives inline in `globals.css` via `@theme inline`).
- All animation keyframes/classes (`animate-float`, `animate-fade-in-up`, `.stagger-1`–`.stagger-6`, `animation-delay-*`, etc.) are hand-written in `globals.css`, not Tailwind's built-in animation utilities. Reuse these existing classes for new components rather than inventing new keyframes.
- Two fonts are loaded in `src/app/layout.tsx` via `next/font/google`: Poppins (`--font-poppins`, used for headings/buttons/nav) and Lora (`--font-lora`, body text) — wired through `@theme inline` as `--font-heading` / `--font-body`.
- Path alias: `@/*` → `./src/*` (see `tsconfig.json`).

## Coding Conventions

- Use early returns over nested conditionals.
- Style exclusively with Tailwind utility classes on elements; avoid separate CSS files or inline `style` unless a value must come from JS (e.g. computed animation delays, already done in `page.tsx`).
- Event handlers are named with a `handle` prefix (e.g. `handleClick`).
- Prefer `const fn = () => {}` arrow function components/helpers, typed explicitly, over `function` declarations.
- Interactive/clickable elements need accessibility attributes (`aria-label`, keyboard handlers, appropriate `tabIndex`) — several existing `<a>`/`<svg>` icon buttons in `HookCard.tsx` and `page.tsx` are missing labels; don't propagate that pattern into new code.

## Repo-Specific Tooling

- `.claude/commands/infinite.md` defines a custom `/infinite` slash command for spawning parallel sub-agents that generate numbered iterations against a spec file into an output directory (used, e.g., to produce the multiple hero variants from `specs/hero.spec.md`).
- `memory/spec/CLAUDE.md` — full product spec (vision, data model, MVP scope, phased roadmap).
- `specs/hero.spec.md` — structural/visual spec for hero section variants.

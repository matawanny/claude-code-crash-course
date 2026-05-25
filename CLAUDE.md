# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Structure

This is a **branch-based learning course** for Claude Code. Each `project/*` branch is an independent topic — commits within a branch are ordered chronologically to teach a concept step by step. Branches are not meant to be merged together.

Current branch: `project/hookhub` — contains a Next.js app under `hookhub/`.

## HookHub App (Next.js)

All Next.js work lives inside the `hookhub/` subdirectory. Run all commands from there.

```bash
cd hookhub

npm run dev      # start dev server at http://localhost:3000
npm run build    # production build
npm run lint     # ESLint
```

**Important:** This project uses Next.js 16.2.6 with React 19 — versions that post-date standard training data and have breaking changes. Before writing any Next.js code, read the relevant guide in `hookhub/node_modules/next/dist/docs/`. The `hookhub/AGENTS.md` (included via `hookhub/CLAUDE.md`) enforces this.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19
- **Styling:** Tailwind CSS v4 (PostCSS plugin, no `tailwind.config` file)
- **Language:** TypeScript 5
- **Linting:** ESLint 9 with `eslint-config-next`

## App Router Conventions

Entry points under `hookhub/src/app/`:
- `layout.tsx` — root layout with Geist font variables applied to `<html>`
- `page.tsx` — home route (`/`)
- `globals.css` — global styles imported by the layout

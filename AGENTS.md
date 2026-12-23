# AGENTS.md

Universal instructions for AI coding agents (Claude Code, Cursor, Codex, etc.) working on this repo.
Claude Code reads this via `CLAUDE.md`. Cursor also reads it natively.

## Project
JaiOS portfolio: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind + Zustand frontend (`frontend/`), FastAPI backend (`backend/`), Postgres via Docker.

## Coding principles — simplicity first
Write the simplest code that fully solves the problem. If two approaches work, ship the one a junior dev can read in 10 seconds.
- **KISS**: no speculative abstractions; plain functions and early returns beat clever one-liners.
- **DRY (within reason)**: extract a helper at 3+ repeats; a little duplication beats the wrong abstraction.
- **YAGNI**: no config/options/layers "for the future". Delete dead code instead of commenting it out.
- **SOLID (light)**: one responsibility per function/component; extend with small new pieces; depend on small interfaces/props.
- **Naming**: names say intent (`getActiveUsers`), booleans read as questions (`isOpen`). Keep functions short.
- **Comments**: only the *why* (intent, trade-offs, constraints), never the *what*.
- When in doubt, choose the option with fewer moving parts.

## Stack conventions (`**/*.ts`, `**/*.tsx`)
- Functional components only. Default to Server Components; add `"use client"` only for state, effects, or browser APIs.
- One component per file, named after the component. Reusable logic in `hooks/`, pure helpers in `lib/`.
- Local UI state: `useState`. Shared OS/app state: Zustand store in `store/os-store.ts`. No new global state unless two unrelated components truly need it.
- Tailwind utility classes only; merge conditional classes with `cn`/`clsx` from `lib/utils.ts`. Reuse `components/ui/` primitives first.
- Static content in `data/`. Keep types near use. No `any`.
- Before finishing, all must pass: `pnpm lint`, `pnpm typecheck`, `pnpm build`.

## Dev servers — user-owned only
Do **not** start `pnpm dev`, `pnpm dev:frontend`, `pnpm dev:backend`, `next dev`, `uvicorn`, or similar for your own testing. Assume the user runs the stack (frontend http://localhost:3000, backend http://localhost:8000). Never start a second instance (causes 3001 port clashes).

If unavoidable (task can't be done otherwise, or user asks): check for an existing server first, prefer compile-only checks, and **stop the process when finished** (Windows: `taskkill /PID <pid> /F`).

Use instead: `pnpm typecheck`, `pnpm lint`, `pnpm build`, `cd backend && python -m pytest`, IDE diagnostics, direct code inspection, or ask the user to refresh their running server.

| Command | Purpose |
|---|---|
| `pnpm dev` | Docker + frontend + backend together |
| `pnpm dev:frontend` / `pnpm dev:backend` | Next.js :3000 / FastAPI :8000 |
| `pnpm setup:frontend` / `pnpm setup:backend` | Install deps |
| `pnpm docker:up` / `pnpm docker:down` | Local Postgres (:5433) |

## SDLC workflow
Non-trivial work runs through six specialist subagents (definitions in `.claude/agents/` and `.cursor/agents/`):
1. **scope-analyst** — WHAT and WHY (no code)
2. **planner** — simplest plan (no code)
3. **implementer** — write the code
4. **tester** — lint, typecheck, build, manual checks
5. **impact-checker** — regression check
6. **shipper** — final review and summary

Skip phases only for trivial one-line changes.

**Handoff rule:** all cross-agent context lives in `.sdlc/<task-slug>.md` (from `.sdlc/TEMPLATE.md`). Each agent reads the whole file first, writes only its own section, never deletes earlier sections. scope-analyst and planner edit only the handoff file, never source code. Full protocol: `.sdlc/README.md`.

# Work Log — AI Video Transition Studio

**Repo:** https://github.com/Liuhb1024/video-transition-studio  
**Branch:** main  
**Last updated:** 2026-06-12

## Session 1 — 2026-06-12

### Phase 0: Project Initialization (IN PROGRESS)

**Target:** Scaffold the full project skeleton with database, auth, layout, and asset upload.

### Task Log

| # | Task | Status | Assigned To | Notes |
|---|---|---|---|---|
| 0.1 | Git init + remote + .gitignore | ✅ Done | Codex | Initialized git repo, set `origin`, fetched remote with no conflicts. |
| 0.2 | Scaffold Next.js 14 + deps | ⬜ Pending | Codex | App Router, TS, Tailwind, shadcn/ui-style components, Prisma config created; dependency install/dev verification pending. |
| 0.3 | Prisma schema + migrate | ⬜ Pending | Codex | Schema and seed created; migration pending local PostgreSQL connectivity. |
| 0.4 | NextAuth.js setup | ✅ Done | Codex | Credentials provider, bcrypt hashing, JWT session, register API, login/register pages. |
| 0.5 | App layout | ✅ Done | Codex | Sidebar, topbar, main slot, route skeletons. |
| 0.6 | Landing page (/) | ✅ Done | Codex | Hero + 3 feature cards. |
| 0.7 | Asset upload (local) | ✅ Done | Codex | Drag-and-drop upload, PNG/JPG/WEBP validation, 20MB limit, sharp thumbnail, Zustand queue. |
| 0.8 | Seed templates (8) | ✅ Done | Codex | Morph, Dissolve, Glitch, Particle, Smear, 3D Camera, Light Leak, Custom. |

### Rules

1. Never commit `.env`, `.env.local`, API keys, or secret files.
2. Every session starts by reading this file and ends by updating task status.

### Decisions

- MVP auth uses `bcryptjs` for bcrypt-compatible hashing to avoid native build friction.
- shadcn/ui is represented by initialized `components.json` plus local shadcn-style Radix/Tailwind components needed by current routes.

### Problems

- Git metadata writes require elevated execution in this sandbox.
- Prisma migration still needs a reachable local PostgreSQL database matching `.env.local`.

# Dev Log

Technical notes kept while building: commands, errors, fixes and small decisions.
For the daily summary, see [BUILD_LOG.md](./BUILD_LOG.md).

> The submission form lists DEVLOG.md as required, but the brief doesn't define it. I'm treating it as a technical journal that complements BUILD_LOG.md.

---

## 2026-12-21 (Day 1)

### Setup
- Scaffolded with `create-next-app` (TypeScript, Tailwind, ESLint, App Router, `src/` dir, `@/*` alias).
- Added `zod` (runtime validation of LLM output) and dev tools `vitest` and `prettier`.
- Added `typecheck` (`tsc --noEmit`), `test` (`vitest run`) and `format` scripts, so CI can run lint, typecheck and tests.
- `.env*` is git-ignored by default. Added `!.env.example` so the template (with no secrets) is committed.

### Decisions
- **Next.js over plain React:** the LLM key has to stay on the server, and Next.js gives API routes, Open Graph image generation and Vercel deploys in one project.
- **Dependencies are added on the day they're used**, not all up front, so the git history matches the build log.
- **`@types/node` bumped from 20 to 22:** the latest Vitest declares a peer dependency on `@types/node` 22+, and the version create-next-app installs caused an `ERESOLVE` error. 22 also matches the Node LTS I run locally.
- **Cost engine is pure functions** (`src/lib/cost.ts`) with no I/O, so every lever can be unit-tested in isolation.

### Errors and fixes
- _(write down any error you hit, what you suspected, and what fixed it)_

### Notes to self
- Money maths: compare floats with `toBeCloseTo` in tests, because `0.1 + 0.2 !== 0.3`.
- Levers must be applied in sequence on the result of the previous one. Adding up independent savings double-counts.

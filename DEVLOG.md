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
- `cd llm-cost-optimizer` failed: "No such file or directory". The first `create-next-app` run never finished creating the folder. Checked that `node`, `npx` and `git` worked, then re-ran it from a clean `~/projects` folder and it worked.
- `git push` failed with "Repository not found". I had pasted placeholder text (`<your-username>`, then an example username) into the remote URL. Fixed with `git remote set-url origin` using the exact HTTPS URL copied from the GitHub repo page.

### Notes to self
- Money maths: compare floats with `toBeCloseTo` in tests, because `0.1 + 0.2 !== 0.3`.
- Levers must be applied in sequence on the result of the previous one. Adding up independent savings double-counts.

---

## 2026-12-22 (Day 2)

### Setup
- Added GitHub Actions CI (`.github/workflows/ci.yml`): on every push and PR to `main`, it runs `npm ci`, lint, type-check and tests on Ubuntu with Node 22.
- Bumped `actions/checkout` and `actions/setup-node` from v4 to v5 to clear the Node 20 deprecation warning.

### Errors and fixes
- **README showed a blank app name on GitHub.** The title read "— LLM Cost Optimizer". Cause: GitHub renders Markdown as HTML, so the placeholder `<App Name>` was treated as an unknown HTML tag and hidden. Fix: replaced it with the real name (TokenTrim). Lesson: don't use `<...>` placeholders in Markdown prose.
- **CI failed on type-check: `Cannot find name 'LayoutProps'`, but it passed locally.**
  - Suspected: a missing import or a TypeScript version difference between my laptop and CI.
  - Actual cause: Next.js generates route types (including `LayoutProps`) into `.next/types` whenever `next dev` or `next build` runs. `.next/` is git-ignored, so the fresh CI machine never had those files. My laptop only had them because I'd run `npm run dev`.
  - Reproduced locally by deleting `.next` and running `tsc --noEmit`. Same error.
  - Fix: the `typecheck` script now runs `next typegen && tsc --noEmit`, so types are generated first.
  - Lesson: CI starts from a clean checkout. Anything generated locally and git-ignored has to be regenerated as a step.

### Decisions
- **CI runs on `main` only**, matching the brief: green checks on every push to main.
- **`npm ci` instead of `npm install` in CI:** it installs the exact versions from `package-lock.json`, so CI tests the same dependency tree I run locally.

### Notes to self
- To check a CI fix before pushing, simulate a fresh machine: `rm -rf .next` (and if needed `node_modules`), then run the same commands CI runs.

---

## AI tool usage (running log, used for RETRO.md)

- **Claude (chat assistant):** analysed the assignment brief, explained LLM pricing concepts (tokens, input/output pricing, caching, batch, lever ordering), and drafted the README/BUILD_LOG/DEVLOG templates and the initial `types.ts`, `cost.ts` and `cost.test.ts`. I reviewed each file before committing.
- **Where it was wrong (caught):** its first install command (`npm install -D vitest prettier`) failed with an `ERESOLVE` peer-dependency conflict on `@types/node`. Fixed by installing `@types/node@22`.
- **Where it was wrong (caught):** its README template used `<App Name>` as a placeholder, which GitHub hid as an HTML tag.
- **Where it was wrong (caught):** its local test of the setup missed the CI `LayoutProps` failure, because its test folder already had generated Next.js types. CI caught it.
- **What I don't trust it with:** model prices and benchmark placements. I verify every number on the provider's official pricing page myself and record the date checked.

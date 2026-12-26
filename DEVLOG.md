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

## 2026-12-23 (Day 3)

### Learned / decisions
- Worked through LLM pricing by hand: input vs cached input vs output, batch discounts, and why savings levers must be applied in sequence (a naive sum claimed more savings than the whole bill).
- Started PRICING_SOURCES.md with OpenAI.

### Errors and fixes
- `git push` failed: "Failed to connect to github.com:443". Network issue; a retry a few minutes later worked. Commits keep their local date, so the day still counts.
- `tail` not found: I was in PowerShell, not Git Bash. Stick to one terminal.

---

## 2026-12-24 (Day 4)

### Setup
- PRICING_SOURCES.md for 6 providers, from official pages only.

### Errors and fixes
- **Windows Notepad's Markdown mode escaped `#`, `*` and `-` when pasting** (`## OpenAI` became `\## OpenAI`), so files rendered with backslashes on GitHub. Fixed with a sed script and switched to VS Code for Markdown.
- OpenAI cache writes: first draft said "no extra charge"; the pricing page has 30-minute and 12-hour write prices. Corrected.

### Decisions
- Cache writes modelled as one write per cache window under steady traffic (OpenAI 30 min → 1,440/month; Anthropic 1 h → 720/month).
- Mistral marketing vs docs prices conflict: used the docs table (names exact model versions).
- Dropped Gemini 3.8 Flash: its price doubles on 2027-01-01 to match Hydrogen.

---

## 2026-12-25 (Day 5)

### Setup
- MODEL_TIERS.md + `src/data/tiers.ts`; 19 models in `src/data/models.ts`; cost engine `src/lib/engine.ts`; form + results page; Vercel deploy.

### Errors and fixes
- Vitest couldn't resolve `@/...` imports (only TypeScript knew the alias). Added `vitest.config` with the same alias; then renamed it to `.mts` to fix Vite's "ESM syntax in a file loaded as CommonJS" warning.
- React lint error "Calling setState synchronously within an effect" when loading saved data. Fixed by loading the calculator in the browser only (`dynamic(..., { ssr: false })`) and reading localStorage once, in the state initialiser.
- Next.js pre-render error on `Date.now()` in id generation. Switched to `crypto.randomUUID()` in browser-only code.

### Decisions
- Engine takes an injected `Catalog`, so tests use a tiny fake catalog with easy prices.
- Downgrade picks the model that is cheapest after caching and batch, not the lowest list price.
- System fonts and a CSS bar chart (no downloads): Lighthouse 100s.

---

## 2026-12-26 (Day 6)

### Setup
- Supabase: 4 tables, RLS on with no policies, two `security definer` SQL functions (rate limit, LLM spend), execute revoked from `anon`/`authenticated`.
- API routes: `/api/reports`, `/api/leads`, `/api/intake`. Share page `/r/[id]` with Open Graph and X images.
- Intake: Gemini 3.5 Flash-Lite (Groq optional), JSON output, Zod validation, review step.

### Errors and fixes
- **Next.js 16 build error** "uncached or runtime data during prerendering" on `/r/[id]` (`cacheComponents` is on). Fixed with `export const instant = false` so the route renders at request time.
- **OG image:** "Expected <div> to have explicit display: flex" when a div had several text pieces. Joined them into one template string; then the lines rendered side by side because of a React fragment, so wrapped them in a flex column. Found by opening the generated image, not from tests.
- Savings figure wrapped mid-number ("$13,31 / 6") because of `break-all` on the whole paragraph; moved it to the link only.
- Groq console sign-in failed → switched the intake to Gemini; kept Groq behind the same function.
- Gemini's new "auth key" type: docs only show the `x-goog-api-key` header, so I used the native `generateContent` API rather than the OpenAI-compatible endpoint.

### Decisions
- Rate limits fail open for reports and leads, but the LLM spend cap fails closed.
- Worst-case LLM cost is reserved before every call.
- Shared reports store only workload lines and are recalculated on view.

### Testing approach
- End-to-end checks against fake Supabase and fake LLM servers (small Python HTTP servers answering the same requests), because the real keys only exist on Vercel.

---

## AI tool usage (running log, used for RETRO.md)

- **Claude (chat assistant):** analysed the assignment brief, explained LLM pricing concepts (tokens, input/output pricing, caching, batch, lever ordering), and drafted the README/BUILD_LOG/DEVLOG templates and the initial `types.ts`, `cost.ts` and `cost.test.ts`. I reviewed each file before committing.
- **Where it was wrong (caught):** its first install command (`npm install -D vitest prettier`) failed with an `ERESOLVE` peer-dependency conflict on `@types/node`. Fixed by installing `@types/node@22`.
- **Where it was wrong (caught):** its README template used `<App Name>` as a placeholder, which GitHub hid as an HTML tag.
- **Where it was wrong (caught):** its local test of the setup missed the CI `LayoutProps` failure, because its test folder already had generated Next.js types. CI caught it.
- **What I don't trust it with:** model prices and benchmark placements. I verify every number on the provider's official pricing page myself and record the date checked.
- **Where it was wrong (caught):** its Gemini pricing draft missed the 3.5 Flash-Lite cache storage fee.
- **Security slip (mine, caught):** I showed a Gemini API key in a screenshot while sharing my screen; deleted that key and created a new one.

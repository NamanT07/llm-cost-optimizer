# TokenTrim — LLM Cost Optimizer

**Live demo:** https://llm-cost-optimizer-xi-ivory.vercel.app/ · **Demo video:** https://drive.google.com/file/d/1ewKzzVN4OtAeuPC2TyBXNU8AV3MXMmIb/view?usp=drive_link

TokenTrim is a free web app that shows engineering teams how much they're overpaying for LLM APIs. Describe your workloads in plain English or fill in a short form, and it compares 19 models across 6 providers to find cheaper models that meet your quality bar, plus the prompt-caching, batch, routing and committed-capacity savings you're missing. It's built for engineering leads and founders at early-stage startups whose LLM bill grows every month, as a lead-generation tool for Meterline (a fictional LLM cost-routing company; Round 1 take-home).

## Screenshots

| Landing + calculator | Plain-English intake, reviewed before use |
|---|---|
| ![Landing page with the workload form and live results](docs/screenshots/1-landing.png) | ![Extracted workloads with "guessed" badges](docs/screenshots/2-intake-review.png) |

| Results: savings, lever chart, top 3 options | Public shared report |
|---|---|
| ![Results with headline savings, lever chart and top-3 comparison](docs/screenshots/3-results.png) | ![Shared report page at /r/id](docs/screenshots/4-shared-report.png) |

Link preview image generated for each shared report (Open Graph / X):

![Open Graph image showing annual savings](docs/screenshots/5-share-preview-image.png)

Lighthouse on the deployed URL (mobile and desktop): Performance 100, Accessibility 100, Best Practices 100, SEO 100.

## Features

- **Workload input:** multiple workloads; 19 models across OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq (flagship, mid and smallest each, including open-weight gpt-oss on Groq); task type, quality requirement, volumes, repeated-prefix share, batchable share. Saved in the browser across reloads.
- **Plain-English intake:** an LLM extracts workloads from a description. Output is validated against a schema, guessed values are marked, the user reviews before anything is calculated, and the form is the fallback on any failure. Daily LLM spend is hard-capped.
- **Cost engine:** deterministic TypeScript. Current cost at list price, then five levers applied in sequence so nothing is double-counted: cheaper model → prompt caching (real cache read/write prices) → batch → routing → Meterline 20% committed capacity.
- **Results:** current vs optimised spend, annual savings, a chart of each lever's contribution, per-workload reasoning, and the top 3 options with quality tier and trade-off. Honest messaging under $50/month; Meterline call CTA over $1,000/month.
- **Lead capture:** email (plus optional company, role, spend band) stored in Supabase, confirmation email via Resend, per-IP rate limits, input length limits.
- **Shareable reports:** a public `/r/<id>` URL without personal data, with a dynamic Open Graph image and X card.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS (system fonts, no UI library) |
| Validation | Zod |
| Tests | Vitest (29 tests, see [TESTS.md](./TESTS.md)) |
| Database | Supabase Postgres (Row Level Security on) |
| Email | Resend |
| LLM (intake only) | Gemini 3.5 Flash-Lite, or gpt-oss-20b on Groq |
| Hosting / CI | Vercel · GitHub Actions |

Why each was chosen: [ARCHITECTURE.md](./ARCHITECTURE.md).

## Quick start

### Prerequisites
- Node.js 22
- npm

### Run locally
```bash
git clone https://github.com/NamanT07/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
npm run dev            # http://localhost:3000
```
The calculator works with no environment variables at all. Saving, sharing, email and the AI intake need the variables below; without them they show a friendly "not available" message and the form keeps working.

### Useful scripts
```bash
npm run lint        # ESLint
npm run typecheck   # Next.js route types + TypeScript
npm test            # Vitest
npm run format      # Prettier
npm run build       # production build
```

### Environment variables

Copy `.env.example` to `.env.local` for local development. On Vercel, add them under Project → Settings → Environment Variables.

| Variable | Purpose | Secret |
|---|---|---|
| `SUPABASE_URL` | Supabase project URL | No |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret key, server only | **Yes** |
| `RESEND_API_KEY` | Sends the report email | **Yes** |
| `RESEND_FROM` | Sender, default `TokenTrim <onboarding@resend.dev>` | No |
| `GEMINI_API_KEY` | LLM for the intake (preferred) | **Yes** |
| `GROQ_API_KEY` | Alternative LLM for the intake | **Yes** |
| `LLM_DAILY_SPEND_CAP_USD` | Daily LLM budget, default 2, max 5 | No |
| `NEXT_PUBLIC_SITE_URL` | Base URL for share links (defaults to the Vercel production domain) | No |
| `RATE_LIMIT_SALT` | Extra secret mixed into hashed IPs | Optional |

### Database setup
In Supabase: SQL Editor → New query → paste [`supabase/schema.sql`](./supabase/schema.sql) → Run. It creates the four tables with Row Level Security and two locked-down SQL functions (rate limit, LLM spend cap).

### Deploy
1. Push the repo to GitHub.
2. On Vercel: Add New → Project → import the repo (framework: Next.js, no settings to change).
3. Add the environment variables above, then redeploy.
4. Every push to `main` deploys automatically; CI runs lint, type-check and tests on every push.

## Decisions

1. **The LLM never touches the maths.** It only turns a description into form fields, and its output is schema-validated and reviewed by the user. Costs and recommendations are deterministic code, so the same input always gives the same, testable answer, and a bad LLM reply can't produce a wrong savings figure.
2. **Levers are a pipeline, not a sum.** Each lever starts from the previous lever's result (cheaper model first, commercial discount last), so the per-lever savings always add up to the total. A naive sum claimed more savings than the whole bill in my worked example. The downgrade picks the model that is cheapest *after* caching and batch, because a model with cheap caching can beat a lower sticker price.
3. **Quality tiers come from one public benchmark plus task rules, not from opinions.** Each model's tier is set by its Artificial Analysis Intelligence Index score, then adjusted per task (classification is easier, code and agentic harder). That's why Mistral Large 4, Mistral's most expensive model, is "basic": it scores below Mistral's cheaper 5 Flash. Trade-off: one index doesn't test the user's own prompts (see MODEL_TIERS.md).
4. **Prices live in code, not a database.** They change monthly at most. In git, every price change is a reviewed commit with a source link and a date, checked by tests. Trade-off: updating a price needs a redeploy.
5. **Shared reports store only workload lines, and are recalculated on view.** Nothing personal can leak through a public link, and shared numbers always reflect current prices. Email is asked for only after the user has seen their results, and the form's offer depends on the savings (book a call over $1,000/month, price-drop alerts under $50/month).

Other decisions are recorded in BUILD_LOG.md, DEVLOG.md and RETRO.md.

## Project docs

| File | What's in it |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System diagram, data flow, stack choices, cost/latency bounds, scaling to 10k reports/day |
| [BUILD_LOG.md](./BUILD_LOG.md) | Daily log |
| [DEVLOG.md](./DEVLOG.md) | Technical journal: errors, fixes, decisions, AI-tool usage |
| [RETRO.md](./RETRO.md) | Retrospective |
| [TESTS.md](./TESTS.md) | Every automated test and how to run it |
| [PRICING_SOURCES.md](./PRICING_SOURCES.md) | Every price, with its official source and the date checked |
| [MODEL_TIERS.md](./MODEL_TIERS.md) | Quality tiers per task type, with sources |
| [PROMPTS.md](./PROMPTS.md) | Intake prompt, output schema, failure handling |
| [GTM.md](./GTM.md) · [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) · [METRICS.md](./METRICS.md) | Go-to-market, unit economics, metrics |
| [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY.md](./LANDING_COPY.md) | User research and landing copy |

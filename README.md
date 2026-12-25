# TokenTrim — LLM Cost Optimizer

> 🚧 Work in progress. Round 1 take-home for Meterline (fictional company).

TokenTrim is a free web app that shows engineering teams how much they could save on their LLM API bill. Describe your workload in plain English or fill in a short form. You get an instant breakdown: what you spend today, which cheaper models meet your quality needs, and which pricing levers you're missing (prompt caching, batch, routing, committed capacity).

It is built for engineers and founders at early-stage startups whose LLM bill is growing every month and who haven't had time to check whether a cheaper model would do the same job.

**Live demo:** https://llm-cost-optimizer-xi-ivory.vercel.app/ · **Demo video:** _coming soon_

## Screenshots

_Coming soon (landing page, workload form, results page)._

## Features (MVP)

- [ ] **Workload input:** multi-line workloads across 6+ providers. Form state persists across reloads.
- [ ] **Plain-English intake:** an LLM turns a description into structured workload lines. The output is validated with a schema, the user reviews it, and the form is the fallback if the call fails.
- [ ] **Cost engine:** deterministic code for downgrade, caching, batch, routing and committed-capacity levers, with no double-counting.
- [ ] **Results page:** headline savings, per-line breakdown, top-3 model comparison and a lever chart.
- [ ] **Lead capture:** email capture, a stored lead, a transactional email and abuse protection.
- [ ] **Shareable report URL:** a public URL with a dynamic Open Graph image.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Validation | Zod |
| Tests | Vitest |
| Database | Supabase (Postgres) _(planned)_ |
| Email | Resend _(planned)_ |
| Rate limiting | Upstash Redis _(planned)_ |
| Hosting | Vercel |

The reasons for these choices go in [ARCHITECTURE.md](./ARCHITECTURE.md).

## Quick start

### Prerequisites
- Node.js 22 (LTS)
- npm

### Install and run locally
```bash
git clone https://github.com/NamanT07/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

### Useful scripts
```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript, no emit
npm test            # Vitest
npm run format      # Prettier
npm run build       # production build
```

### Environment variables

| Variable | Purpose | Required |
|---|---|---|
| `LLM_API_KEY` | Key for the intake LLM (server only) | For AI intake |
| `LLM_DAILY_SPEND_CAP_USD` | Hard daily cap on LLM spend | Yes |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | For lead capture |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase server key (never exposed to the client) | For lead capture |
| `RESEND_API_KEY` | Transactional email | For lead capture |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Rate limiting | Yes in production |
| `NEXT_PUBLIC_SITE_URL` | Base URL for share links and OG images | Yes |

The app works with no LLM key: plain-English intake is turned off and the manual form is used.

### Deploy
_Coming soon (Vercel steps)._

## Decisions

_Five trade-offs and the reasons for them. Filled in during the week._

1. _TBD_
2. _TBD_
3. _TBD_
4. _TBD_
5. _TBD_

## Project docs

| File | What's in it |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System diagram, data flow, stack choices, scaling |
| [BUILD_LOG.md](./BUILD_LOG.md) | Daily log |
| [RETRO.md](./RETRO.md) | Retrospective |
| [TESTS.md](./TESTS.md) | Automated tests and how to run them |
| [PRICING_SOURCES.md](./PRICING_SOURCES.md) | Every price, with its source and the date it was checked |
| [MODEL_TIERS.md](./MODEL_TIERS.md) | Quality tiers per task type, with sources |
| [PROMPTS.md](./PROMPTS.md) | LLM prompts and output schema |
| [GTM.md](./GTM.md) · [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) · [METRICS.md](./METRICS.md) | Business thinking |
| [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY.md](./LANDING_COPY.md) | User research and copy |

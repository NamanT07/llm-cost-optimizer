# Architecture

## System diagram

```mermaid
flowchart LR
  subgraph Browser
    UI[Form + results<br/>React client components]
    LS[(localStorage<br/>workload draft)]
    ENG[Cost engine<br/>pure TypeScript]
  end

  subgraph Vercel["Vercel (Next.js server)"]
    INT["/api/intake"]
    REP["/api/reports"]
    LEAD["/api/leads"]
    SHARE["/r/[id] page<br/>+ OG image"]
  end

  subgraph Supabase["Supabase Postgres (RLS on, no public policies)"]
    T1[(reports)]
    T2[(leads)]
    T3[(rate_limits)]
    T4[(llm_usage)]
  end

  LLM[Gemini 3.5 Flash-Lite<br/>or Groq gpt-oss-20b]
  MAIL[Resend email API]

  UI <--> LS
  UI --> ENG
  UI -- description --> INT
  INT -- rate limit + spend cap --> T3 & T4
  INT -- prompt --> LLM
  UI -- workload lines --> REP --> T1
  UI -- email form --> LEAD --> T2
  LEAD --> MAIL
  SHARE -- read lines --> T1
  SHARE --> ENG
```

The cost engine is the same TypeScript code in two places: in the browser (instant results while typing) and on the server (shared report pages, preview images, the email's savings figure).

## Data flow: plain English → final report

1. **Describe.** The user types a description (10–2,000 characters) and clicks "Fill the form for me".
2. **Guard.** `/api/intake` checks, in order: an LLM key and the database are configured; the visitor (hashed IP) has made fewer than 10 intake calls this hour; the length is within limits; today's LLM budget can cover this call's **worst-case** cost (reserved atomically in Postgres before calling the model). Any "no" returns `fallback: true` and the UI points to the manual form.
3. **Extract.** The server sends the system prompt (`buildSystemPrompt()`, which embeds the 19 model ids from `src/data/models.ts`) and the description to the LLM with temperature 0 and JSON output mode, with a 20-second timeout.
4. **Validate.** `parseIntakeOutput()` strips a code fence if present, parses JSON, and validates it with the same Zod schema used for saved form data. Unknown model ids, out-of-range numbers, missing fields or zero workloads → rejected → manual form.
5. **Review.** The browser shows the extracted fields, with a "guessed" badge on everything the model inferred. No cost is shown yet. The user clicks "Use these in the form" or "Discard".
6. **Calculate.** The lines go into the form (saved to localStorage on every change). The cost engine (`src/lib/engine.ts`) runs in the browser on every change: list price → downgrade → caching → batch → routing → 20% commitment, each lever applied to the result of the previous one, so savings can't be double-counted.
7. **Report.** The results show current vs optimised spend, a lever chart, per-workload reasoning, and the top 3 options with quality tier and trade-off.
8. **Save and share.** "Get a shareable link" posts the workload lines (no personal data) to `/api/reports`, which stores them under a random 10-character id. `/r/[id]` loads them, re-runs the engine with current prices, and renders the report; `opengraph-image.tsx` draws the preview image.
9. **Lead.** The email form posts to `/api/leads` (rate-limited, validated). The lead is stored, then Resend sends the report link. If the email fails, the lead is still saved and the user still has the link.

## Why this stack

| Choice | Why | Trade-off accepted |
|---|---|---|
| **Next.js (App Router) + TypeScript** | One project for UI and server code. The LLM key must stay on the server, so I needed server routes anyway; Next.js gives them without a separate backend, plus built-in Open Graph image generation and one-click Vercel deploys. TypeScript catches pricing-data typos and keeps the engine's types honest (the brief also prefers it). | Next.js 16's newer rules cost me time (route type generation in CI, a pre-render rule for database-backed pages; see BUILD_LOG and RETRO). |
| **Cost engine as pure functions, run in the browser** | Instant results while typing; trivially unit-testable; deterministic, as the brief requires. | The engine ships to the browser (small: plain arithmetic over 19 models). |
| **Prices and tiers as TypeScript constants, not a database** | Prices change monthly at most. In git, every change is a reviewed commit with a source, type-checked and tested. | A price change needs a redeploy (about a minute on Vercel). |
| **Supabase (Postgres)** | Real database with a free tier, SQL functions for atomic counters, and Row Level Security. On the brief's approved list. | One more vendor; database is in eu-west-1 while users may be anywhere (fine at this scale). |
| **Resend over HTTP** | Simplest transactional email; one `fetch` call, no SDK. | Without a verified domain it only sends from a test address to the account owner's email. A domain is the first thing to add before real launch. |
| **Gemini 3.5 Flash-Lite (Groq optional)** | Cheapest capable models from our own price table; extraction is an easy task. Groq was the first choice but I couldn't create an account during the week (see PROMPTS.md). | Two code paths in `llm.ts`, both small. |
| **Tailwind, system fonts, CSS bar chart** | No font or chart-library downloads: Lighthouse 100/100/100 on mobile. | The chart is simpler than a charting library's. |

## Keeping LLM cost and latency bounded

- **One LLM call per intake, and only when the user asks.** Nothing else in the app uses an LLM. The engine, recommendations, share pages and preview images make zero LLM calls.
- **Hard input and output limits.** Description ≤ 2,000 characters; `maxOutputTokens` 2,000. So the worst case per call is known in advance: about $0.0058 on Gemini 3.5 Flash-Lite.
- **Daily cap reserved before the call, failing closed.** `reserve_llm_spend()` atomically adds the worst-case cost to today's row in `llm_usage` only if the total stays under `LLM_DAILY_SPEND_CAP_USD` (default $2, clamped to $5 in code). If the budget is used up, or the check itself errors, there is no LLM call.
- **Per-IP rate limit.** 10 intake calls per hour per hashed IP, so one visitor can't use up the day's budget.
- **Latency.** Temperature 0, a small fast model, and a 20-second timeout. Typical extraction is a few seconds; on timeout the user gets the form immediately.
- **Graceful degradation.** Without an LLM key, database or budget, the manual form still works fully.

## What I'd change for 10,000 reports a day

10,000 reports/day is about 7 per minute on average. Postgres and Vercel handle that easily; the pressure points are the LLM budget, write volume in small tables, and repeated work on popular share links.

1. **LLM budget.** If, say, 30% of reports use intake, that's 3,000 calls/day ≈ $17/day at worst case: over the $5 cap. Options, in order: record actual token usage from the API response and refund the unused reservation (real cost is usually far below worst case); cache intake results by a hash of the normalised description; and raise the cap deliberately as a marketing cost, since each qualified lead is worth far more (see UNIT_ECONOMICS.md).
2. **Rate-limit table growth.** One row per visitor per hour adds up. Add a scheduled job (Supabase cron) to delete windows older than a day, or move rate limiting to a key-value store like Upstash Redis with built-in expiry.
3. **Cache share pages and preview images.** A viral report can be opened thousands of times. Report lines never change after saving, so cache the page and OG image per id (Next.js `"use cache"` with a long lifetime, invalidated on deploy so prices stay current).
4. **Indexes and housekeeping.** Index `leads(created_at)` and `leads(report_id)` for the sales team's queries; expire unshared reports after a set period; add monitoring on 5xx rates and the LLM spend row.
5. **Abuse at scale.** Add a CAPTCHA-style challenge (e.g. Cloudflare Turnstile) only on the email and intake forms when traffic looks automated, and verify email ownership before sending more than one email per address.
6. **Email.** Verify a sending domain, use a queue for retries, and track bounces.

## Security notes

- Secret keys (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `GEMINI_API_KEY`) live only in Vercel environment variables and are read only in server code (`src/lib/server/`).
- Every table has Row Level Security enabled and no policies, so the public Supabase key can't read or write anything. The two SQL functions are revoked from `anon`/`authenticated` and granted only to `service_role`.
- Shared reports store workload lines only. Email, company and role are stored in `leads`, never shown publicly.
- IP addresses are hashed (SHA-256 with a salt) before being used as rate-limit keys; raw IPs are not stored.
- Request bodies are size-limited and validated with Zod on the server, even though the browser validates too.

## Known limitations

- Prices are list prices; enterprise discounts aren't modelled.
- Long-context price tiers are ignored (e.g. Claude Haiku 5.5 above 100k-token prompts).
- Routing's "easy share" per task (30% chat, 20% RAG/summaries, 10% code/agentic) is an assumption, shown on the results page.
- Quality tiers come from one benchmark index plus task rules; they don't test the user's own prompts.
- Resend sends only to the account owner's email until a domain is verified.

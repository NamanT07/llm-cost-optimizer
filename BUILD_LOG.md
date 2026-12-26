# Build Log

## Day 1 — 2026-12-21

**Hours worked:** 1.5
**Shipped today:** Read the brief and planned the 6 days. Scaffolded a Next.js + TypeScript + Tailwind app and added Zod, Vitest and Prettier. Added lint, typecheck, test and format scripts. Wrote a README skeleton, an `.env.example` and placeholder files for every required deliverable. Defined the core workload/model types and a base monthly cost function, with tests.
**Learned:** *LLM APIs charge per token (about 3/4 of a word), and output tokens cost more than input. Savings levers like switching models and prompt caching must be applied one after another, not added up, or the tool double-counts savings.*

**Stuck on:** *The project folder wasn't created the first time I ran create-next-app; I re-ran it from a clean ~/projects folder and it worked. Also had to find and extract the starter files zip into the project.*

**Tomorrow:** Collect official prices for 6 providers into PRICING_SOURCES.md, draft MODEL_TIERS.md, add the GitHub Actions CI workflow, and send messages to book 3 customer conversations.

**Assumptions:**

* The brief and form were received on 2026-12-21, so the deadline is 2026-12-27, 11:59 PM IST.
* The submission form lists DEVLOG.md as required, but the brief doesn't define it. I'm treating it as a technical journal (commands, errors, fixes) that complements this file.

## Day 2 — 2026-12-22

**Hours worked:** 3

**Shipped today:** GitHub Actions CI (lint, type-check, tests on every push to main), now green. Fixed the README app name (TokenTrim). Started the AI-usage log in DEVLOG.md.

**Learned:** How LLMs work at their core: they're text-completion machines that predict the next token. They're also stateless, so the model remembers nothing between calls. A chat "remembers" only because the app re-sends the whole previous conversation with every new message. Also learned that CI starts from a clean machine, so anything generated locally and git-ignored (like Next.js route types in .next/) has to be regenerated in CI.

**Stuck on:** CI failed with "Cannot find name 'LayoutProps'" even though it passed locally. Fixed by running `next typegen` before `tsc`.

**Tomorrow:** Collect official pricing for all 6 providers.

## Day 3 — 2026-12-23

**Hours worked:** 5

**Shipped today:** Studied how LLM pricing works (input, cached input, output, batch) and how the levers combine without double-counting. Started PRICING_SOURCES.md with OpenAI.

**Learned:** Because LLMs are stateless, input tokens grow with every chat turn as history is re-sent. That's why input is often the biggest part of the bill and why prompt caching matters. Caching only reduces input cost, batch only applies to work that can wait, and levers must be applied in sequence on the result of the previous one.

**Stuck on:** Understanding the pricing columns took longer than planned, so pricing research is behind schedule.

**Tomorrow:** Finish pricing for the remaining 5 providers, draft MODEL_TIERS.md, and turn prices into typed data in code.


## Day 4 — 2026-12-24
**Hours worked:** 3
**Shipped today:** Official pricing for 17 models across 6 providers in PRICING_SOURCES.md (standard, batch, cache read/write), with URLs, dates and assumptions. Fixed Markdown escaping caused by Notepad.
**Learned:** Pricing rules differ a lot by provider: cache write fees (OpenAI, Anthropic), batch/cache stacking (yes for OpenAI, Anthropic, Google; no for Groq), off-peak pricing (DeepSeek), and scheduled price changes (Gemini 3.8 Flash).
**Stuck on:** Conflicting Mistral prices between the marketing and docs pages; Windows Notepad escaping Markdown on paste.
**Tomorrow:** MODEL_TIERS.md, prices in code (models.ts), and the cost engine levers with tests.


## Day 5 — 2026-12-25
**Hours worked:** 5
**Shipped today:** MODEL_TIERS.md (tiers from the Artificial Analysis Intelligence Index plus task rules), 19 models as typed data, tier rules in code, and the full cost engine (downgrade, caching, batch, routing, commitment) with 16 passing tests.
**Learned:** TypeScript basics coming from Java (types, unions, Record, array methods). Applying levers in sequence on the previous result makes double-counting impossible by design.
**Stuck on:** Vitest didn't understand the "@/" import alias (fixed with vitest.config.mts); a Vite warning about ESM in a CommonJS file (fixed by renaming to .mts).
**Tomorrow:** Workload form, results page, Vercel deploy, then AI intake, lead capture and share URL.
## Day 6 — 2026-12-26
**Hours worked:** 8
**Shipped today:** All remaining MVP features: results page shows quality tier, trade-off and per-line savings; Supabase database (RLS on); shareable report URLs with a dynamic Open Graph image; lead capture with Resend email, savings-based CTA (book a call over $1,000/month, price alerts under $50) and per-IP rate limits; plain-English intake with schema validation, review step, "guessed" badges, fallback to the form and a hard daily LLM spend cap. 29 tests. PROMPTS.md, ARCHITECTURE.md, TESTS.md, README, GTM, UNIT_ECONOMICS, METRICS, LANDING_COPY, RETRO.
**Learned:** How to keep an LLM out of the critical path: one call, validated output, human review, and a budget reserved before the call that fails closed. Also how Row Level Security protects data even when the public key is exposed.
**Stuck on:** Couldn't sign in to the Groq console, so I switched the intake to Gemini 3.5 Flash-Lite (Groq kept as an option). Git push failed twice with "Could not connect to server" (network); retried later. Supabase briefly said I lacked permission to create a project right after creating the org.
**Tomorrow:** Submission deadline. Final checks on the live site, demo video, submit the form.

**Assumptions:** Resend without a verified domain only delivers to the account owner's email; documented as a known limitation for the demo.

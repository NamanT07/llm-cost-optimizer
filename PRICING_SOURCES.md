# Pricing Sources

> 🚧 To be completed (Day 2).

Every price used by the cost engine, with the official URL and the date it was checked.



\# Pricing Sources



Every price used by the cost engine, with the official URL and the date it was checked.

All prices are USD per 1M tokens, Standard tier, normal (short) context, unless noted.

Tiers: F = flagship, M = mid, S = smallest.



\---



\## OpenAI

Short context (requests up to 272k input tokens).



Standard:

\- (F) gpt-6.3-astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

\- (M) gpt-6.2-sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

\- (M) gpt-6.1-terra: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

\- (S) gpt-6-luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

\- Prompt caching (read / 30m write / 12h write): astra $0.40 / $10.00 / $20.00; sol $0.10 / $2.50 / $5.00; terra $0.05 / $1.25 / $2.50; luna $0.01 / $0.125 / $0.25 — https://developers.openai.com/api/docs/pricing — checked 2026-12-23



Batch:

\- (F) gpt-6.3-astra: input $4.00 / output $20.00; cached $0.20 / 30m write $5.00 / 12h write $10.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

\- (M) gpt-6.2-sol: input $1.00 / output $5.00; cached $0.05 / 30m write $1.25 / 12h write $2.50 — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

\- (M) gpt-6.1-terra: input $0.50 / output $2.50; cached $0.025 / 30m write $0.625 / 12h write $1.25 — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

\- (S) gpt-6-luna: input $0.05 / output $0.25; cached $0.005 / 30m write $0.0625 / 12h write $0.125 — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

\- Batch is exactly 50% of Standard in every column, including caching, so batch and caching stack.



\---



\## Anthropic

Pricing page: \_\_\_



Standard:

\- (F)Claude Fable 5.2 : input $8 / output $40 per 1M tokens — \_\_\_ — checked 2026-12-\_\_

\- (M) Claude Opus 5.6: input $4 / output $20 per 1M tokens — \_\_\_ — checked 2026-12-\_\_

\- (S) Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — \_\_\_ — checked 2026-12-\_\_

\- Prompt caching (read / write): (F) $10 / $16; (M) $5 / $8; (S) $2.5 / $4 — \_\_\_ — checked 2026-12-\_\_

&#x20; - Cache duration options (e.g. 5 min / 1 hour) and their write prices,

Batch:

\- Discount: \_\_\_% off input and output — \_\_\_ — checked 2026-12-\_\_

\- Do batch and caching stack? \_\_\_ (yes / no / not stated)



\---





\## Google (Gemini)

Pricing page: https://aistudio.google.com/docs/pricing



Standard:

\- (F) Gemini Carbon (gemini-4-carbon): input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24

\- (M) Gemini Neon (gemini-4-neon): input $3.00 / output $15.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24

\- (M) Gemini Hydrogen (gemini-4-hydrogen): input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24

\- (S) Gemini 3.5 Flash-Lite (gemini-3.5-flash-lite): input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24

\- Output prices include thinking tokens.

\- Prompt caching (cached read, implicit caching only, no write or storage fee): Carbon $0.20; Neon $0.15; Hydrogen $0.075; 3.5 Flash-Lite $0.03 — https://aistudio.google.com/docs/pricing — checked 2026-12-24



Batch (50% off input and output):

\- Carbon $2.00 / $10.00, cached $0.10; Neon $1.50 / $7.50, cached $0.075; Hydrogen $0.75 / $3.75, cached $0.0375; 3.5 Flash-Lite $0.15 / $1.25, cached $0.015 — https://aistudio.google.com/docs/pricing — checked 2026-12-24

\- Batch and caching stack: the batch tables list halved cached prices.



\---



\## Mistral

Pricing pages: https://docs.mistral.ai/inference/pricing (per-model prices), https://mistral.ai/pricing (batch)



Standard:

\- (F) Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24

\- (M) Mistral 5 Flash: input $0.21 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24

\- (S) Mistral 5 Nano: input $0.105 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24

\- Prompt caching (cached input): Large 4 $0.07; 5 Flash $0.025; 5 Nano $0.0125; no write fee listed — https://docs.mistral.ai/inference/pricing — checked 2026-12-24



Batch:

\- Discount: 50% off — https://mistral.ai/pricing — checked 2026-12-24

\- Do batch and caching stack? Not stated, so the engine does not combine them for Mistral.



\---



\## DeepSeek

Pricing page: https://api-docs.deepseek.com/quick\_start/pricing



Standard (peak-hour prices; off-peak is 50% off):

\- (F) deepseek-v4-pro: input (cache miss) $1.32 / output $3.96 per 1M tokens (off-peak $0.66 / $1.98) — https://api-docs.deepseek.com/quick\_start/pricing — checked 2026-12-24

\- (S) deepseek-flash: input (cache miss) $0.30 / output $1.20 per 1M tokens (off-peak $0.15 / $0.60) — https://api-docs.deepseek.com/quick\_start/pricing — checked 2026-12-24

\- Mid tier: DeepSeek offers only these two models.

\- Prompt caching (cache hit): v4-pro $0.044 (off-peak $0.022); flash $0.006 (off-peak $0.003); no write fee listed — https://api-docs.deepseek.com/quick\_start/pricing — checked 2026-12-24

\- Off-peak: 50% off outside peak hours (peak = 01:00–04:00 and 06:00–10:00 UTC, Mon–Fri, excluding Chinese public holidays).



Batch:

\- Not offered (no batch API on the pricing page).



\---



\## Groq (open-weight models)

Pricing pages: https://console.groq.com/docs/models (prices), https://console.groq.com/docs/prompt-caching, https://console.groq.com/docs/batch



Standard:

\- (F) openai/gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-24

\- (S) openai/gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-24

\- Mid tier: none with a public price. Llama 3.3 70B and Llama 3.1 8B are "Contact Sales"; qwen3.8-27b is preview only.

\- Prompt caching: 50% off input for gpt-oss models (cached: 120b $0.165, 20b $0.085); no write fee; cache expires after about 2 hours unused — https://console.groq.com/docs/prompt-caching — checked 2026-12-24



Batch:

\- Discount: 50% off — https://console.groq.com/docs/batch — checked 2026-12-24

\- Batch does not stack with prompt caching (the page says so).



\---



\## Meterline committed capacity

\- Flat 20% off list price, an assumption given in the brief. Applied last, after all other levers.



\---



\## Assumptions and judgment calls

\- \*\*Tier selection:\*\* flagship = the provider's most capable current text model, smallest = its cheapest current text model, mid = in between. Legacy, deprecated and preview models are excluded.

\- \*\*Two mid-tier models (OpenAI, Anthropic, Google):\*\* these providers have two models between flagship and smallest; both are included as mid-tier, giving the downgrade lever more options.

\- \*\*Fewer than three tiers (DeepSeek, Groq):\*\* DeepSeek has only two models. Groq publishes prices for only two production models (both gpt-oss); its Llama models are "Contact Sales" and Qwen is preview. Only priced, production models are used.

\- \*\*Open-weight requirement:\*\* met by gpt-oss-120b and gpt-oss-20b on Groq.

\- \*\*Context length:\*\* OpenAI short-context rates (up to 272k input tokens) and Anthropic Haiku's ≤100k-token rates are used, as typical requests are far shorter.

\- \*\*Google caching:\*\* Carbon, Neon and Hydrogen support implicit caching only (cached read price, no write or storage fee). The engine models implicit caching for all Gemini models. Gemini 3.8 Flash was left out: its price doubles on 2027-01-01 to match Hydrogen, which has a stable price.

\- \*\*Cache writes:\*\* OpenAI uses 30-minute writes, once per 30-minute window (1,440 writes/month); Anthropic uses 1-hour writes, once per hour (720 writes/month). Mistral, DeepSeek, Groq and Google implicit caching have no write fee.

\- \*\*Mistral price conflict:\*\* mistral.ai/pricing lists Mistral Large at $0.50 / $1.50, while the API docs list Mistral Large 4 at $0.70 / $2.10. The engine uses the docs table, which names exact model versions.

\- \*\*DeepSeek peak vs off-peak:\*\* peak prices are used as the list price; the off-peak discount is noted but not modelled as a lever.

\- \*\*Promotions and special modes:\*\* promotional prices, Flex and Fast/priority modes are ignored; the engine uses Standard and Batch rates only.

\- \*\*Batch + caching:\*\* combined only where the provider says so or lists batch cache prices (OpenAI, Anthropic, Google). Not combined for Groq (explicitly doesn't stack) or Mistral (not stated).


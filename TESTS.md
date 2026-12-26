# Tests

29 automated tests, run with [Vitest](https://vitest.dev). They run on every push to `main` in GitHub Actions (`.github/workflows/ci.yml`), together with lint and type-check.

## How to run

```bash
npm install
npm test              # run all tests once
npx vitest            # watch mode while developing
npm run lint && npm run typecheck && npm test   # exactly what CI runs
```

No API keys or database are needed: the tests cover pure functions only. Engine tests use a small test catalog with easy, made-up prices (the worked example from BUILD_LOG Day 3), so they don't break when real prices change. One test runs the engine over all 19 real models.

## Cost engine — `src/lib/engine.test.ts` (9 tests)

| Test | What it covers |
|---|---|
| support bot: downgrade, then caching on the NEW model, then commitment | Full lever pipeline on a chat workload: $256 → $51.20 (cheaper model) → $33.20 (caching applied to the new model's prices, not the old one's) → $26.56 (20% commitment). Batch and routing correctly save $0. |
| ticket tagging: downgrade to the small model, then batch, then commitment | Classification workload: $192 → $9.60 → $4.80 (batch 50%) → $3.84. Caching saves $0 because nothing is repeated. |
| **does not double-count: lever savings add up exactly to the total saving** | Two-workload report: current $448, optimised $30.40. The sum of savings per lever equals the total saving ($417.60), and annual savings are 12× monthly. |
| respects 'must stay frontier': no downgrade, but routes easy requests | With a frontier requirement the model is kept; caching brings $256 to $166, then routing 30% of chat to the small model brings it to $118.69. |
| skips caching when cache writes would cost more than they save | 100 requests/month on a model with expensive cache writes: caching would raise the cost, so the engine saves $0 instead of showing a negative saving. |
| does not stack batch with caching when the provider doesn't allow it | For a provider like Groq, the batch share pays the cheaper of "cached, no batch" ($166) or "batch, no caching" ($128). |
| ranks the top-3 options by final cost, with tier and trade-off | Alternatives are sorted by fully optimised cost and include the quality tier and a trade-off phrase ("Lowest cost", "+$X/mo vs cheapest"). |
| only applies the commitment discount when the line is already optimal | Cheapest model, no repeated prefix, nothing batchable: only the 20% commitment saves money, and the reason says it's already the cheapest. |
| never shows a negative saving and always adds up, for every model and task | Runs the engine on all 19 real models × 6 task types × 3 quality levels (342 cases): no lever ever saves a negative amount, lever savings always add up to the total, and optimised cost never exceeds current cost. |

## Base cost — `src/lib/cost.test.ts` (2 tests)

| Test | What it covers |
|---|---|
| computes the support-bot example: $240 input + $180 output = $420 | The core formula: tokens × price per 1M, input and output separately. |
| returns zero cost for zero requests | Edge case. |

## LLM output validation — `src/lib/intake.test.ts` (5 tests)

| Test | What it covers |
|---|---|
| accepts valid output, including a \`\`\`json code fence, and keeps inferred fields | A valid reply (wrapped in a Markdown code fence, which models sometimes add) is parsed; the `inferred` list is moved out of the line and kept per line id. |
| rejects text that isn't JSON | A chatty reply ("Sure! Here is your workload…") is rejected, so the UI falls back to the form. |
| rejects unknown model ids, out-of-range values and missing fields | Five bad lines: a model we don't price, 75 instead of 0.75 for a share, negative requests, an unknown task type, and a line with only a model id. All rejected. |
| treats an empty result as 'no workload found' so the form takes over | `{"lines": []}` is rejected with a clear message. |
| lists every known model id in the prompt | The prompt is generated from the model data, so it can't drift from what the engine can price. |

## Model data and quality tiers — `src/data/models.test.ts` (6 tests)

| Test | What it covers |
|---|---|
| has valid, positive prices for every model | No zero or negative prices; output ≥ input; cached price < input price; batch discount between 0 and 1. Catches copy mistakes from PRICING_SOURCES.md. |
| has unique ids and covers all six providers | No duplicate ids; OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq all present. |
| throws on an unknown model id | `getModel()` fails loudly on a typo instead of returning undefined. |
| has a tier for every model and every task type | Every model has a quality tier for all 6 task types. |
| applies task rules: classification promotes, code demotes weak models | GPT-6 Luna is basic for chat but strong for classification; DeepSeek Flash is strong for chat but basic for code. |
| maps quality requirements to allowed tiers | "Must stay frontier" allows only frontier; "good enough" adds strong; "cheapest" allows all. |

## Leads and report ids — `src/lib/leads.test.ts` (4 tests)

| Test | What it covers |
|---|---|
| accepts a valid lead, with or without optional fields | Email alone, or with company and role. |
| rejects bad emails, over-long fields and unknown kinds | Invalid email, a 101-character company name, an unknown lead type, and a report id like `../etc`. |
| offers a call above $1,000/mo savings and price alerts below $50/mo | The savings thresholds from the brief decide which form is shown. |
| are 10 random letters/digits and unique | 1,000 generated report ids are all valid and all different. |

## Saved workload — `src/lib/workload.test.ts` (3 tests)

| Test | What it covers |
|---|---|
| restores a valid saved workload | What's saved in the browser comes back unchanged after a reload. |
| falls back to the default for missing, broken or invalid data | No saved data, broken JSON, a removed model, or a share of 5 (500%) all fall back to the default workload instead of crashing. |
| formats money for display | `$1,235` and `$0.43`. |

## Tested by hand (not automated)

These were checked in a real browser against a local build, with fake Supabase and fake LLM servers, before deploying: form state surviving a reload; saving a report and opening its share link; the Open Graph image rendering; lead storage with email and company absent from the public page; the per-IP rate limit (6th sign-up in an hour refused); the daily LLM spend cap (third call refused with a tiny test budget); the intake review panel and "guessed" badges; fallback to the form when the LLM reply is invalid. Lighthouse (mobile) was run on the deployed URL: 100 / 100 / 100 / 100.

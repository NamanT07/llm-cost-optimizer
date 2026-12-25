# Model Tiers

Which models are good enough for each task type. The cost engine only recommends a cheaper model if it meets the user's quality requirement for that task.

The rules below are implemented in [`src/data/tiers.ts`](./src/data/tiers.ts) and tested in [`src/data/models.test.ts`](./src/data/models.test.ts). The table below was produced by running those rules, so if you change a rule, regenerate the table.

## Tiers and quality requirements

| Tier | Meaning |
|---|---|
| **frontier** | Among the most capable models available today |
| **strong** | Clearly capable; good enough for most production work |
| **basic** | Cheap and fast; fine for simple tasks |

| User's requirement (form) | Tiers the engine may recommend |
|---|---|
| "Must stay frontier" | frontier |
| "Good enough is fine" | frontier, strong |
| "Cheapest that works" | frontier, strong, basic |

## Step 1: base tier from a public benchmark

Every model gets a base tier from its score on the **Artificial Analysis Intelligence Index** (v5.1.1), an independent benchmark that combines 10 evaluations covering reasoning, coding, agentic tool use and knowledge work.

- Source: https://artificialanalysis.ai/leaderboards/models — checked 2026-12-25
- Index version: https://artificialanalysis.ai/models/gpt-oss-120b (methodology note) — checked 2026-12-25

| Score | Base tier |
|---|---|
| 55 or more | frontier |
| 35–54 | strong |
| below 35 | basic |

## Step 2: task rules

A single overall score doesn't fit every task. Some tasks are easier than the benchmark average, some are harder.

| Task type | Rule | Why |
|---|---|---|
| Chat, RAG/Q&A | Base tier | General conversation and answering from provided context track overall capability well. |
| Classification/extraction | **Promote one tier** (basic → strong, strong → frontier) | Picking a label or pulling fields is short and well-defined. Small models do it reliably, which is exactly the waste the brief describes. |
| Summarisation | Basic models scoring **30 or more** → strong | Mostly easy, but the weakest models miss key points. |
| Code, agentic/multi-step | Strong models scoring **below 45** → basic; **unscored** models → basic | Multi-step work compounds errors, so it needs more headroom. Without a score, there's no evidence the model can handle it. |

Supporting evidence for the hard tasks, from **Arena** (formerly LMArena), https://arena.ai/leaderboard — checked 2026-12-25:
- **Coding Index:** Claude Fable 5.2 is #1 and GPT-6.3 Astra is #3, consistent with both being frontier for code.
- **Agent Arena Index:** Gemini Neon (#4), Gemini Carbon (#5), Gemini Hydrogen (#10) and GPT-6.1 Terra (#12) are in the top 15, consistent with Neon and Carbon being frontier and Hydrogen and Terra being strong for agentic work.

## Result

Produced by running the rules in `src/data/tiers.ts`.

| Model | Intelligence Index | Chat | Classification | Summarisation | Code | RAG/Q&A | Agentic |
|---|---|---|---|---|---|---|---|
| GPT-6.3 Astra | 61 | frontier | frontier | frontier | frontier | frontier | frontier |
| GPT-6.2 Sol | 54 | strong | frontier | strong | strong | strong | strong |
| GPT-6.1 Terra | 47 | strong | frontier | strong | strong | strong | strong |
| GPT-6 Luna | 24 | basic | strong | basic | basic | basic | basic |
| Claude Fable 5.2 | 62 | frontier | frontier | frontier | frontier | frontier | frontier |
| Claude Opus 5.6 | 65 | frontier | frontier | frontier | frontier | frontier | frontier |
| Claude Sonnet 5.6 | 59 | frontier | frontier | frontier | frontier | frontier | frontier |
| Claude Haiku 5.5 | 34 | basic | strong | strong | basic | basic | basic |
| Gemini Carbon | 55 | frontier | frontier | frontier | frontier | frontier | frontier |
| Gemini Neon | 59 | frontier | frontier | frontier | frontier | frontier | frontier |
| Gemini Hydrogen | 51 | strong | frontier | strong | strong | strong | strong |
| Gemini 3.5 Flash-Lite | not scored | basic | strong | basic | basic | basic | basic |
| Mistral Large 4 | 24 | basic | strong | basic | basic | basic | basic |
| Mistral 5 Flash | 37 | strong | frontier | strong | basic | strong | basic |
| Mistral 5 Nano | 34 | basic | strong | strong | basic | basic | basic |
| DeepSeek V4 Pro | not scored | strong | frontier | strong | basic | strong | basic |
| DeepSeek Flash | 40 | strong | frontier | strong | basic | strong | basic |
| gpt-oss-120b (Groq) | not scored | basic | strong | basic | basic | basic | basic |
| gpt-oss-20b (Groq) | not scored | basic | strong | basic | basic | basic | basic |

## Where I used judgment

- **Unscored models.** Four models have no current Intelligence Index score:
  - **Gemini 3.5 Flash-Lite → basic.** It is the cheapest Google model in this list, and there is no score to justify a higher tier.
  - **DeepSeek V4 Pro → strong.** It's DeepSeek's larger model, and DeepSeek Flash (its smaller sibling) scores 40, so V4 Pro is at least strong. Not frontier without evidence. Basic for code and agentic, by the unscored rule.
  - **gpt-oss-120b and gpt-oss-20b (Groq) → basic.** Artificial Analysis lists sub-scores for gpt-oss-120b (LiveCodeBench 87.8%, Terminal-Bench Hard 23.5%), which show decent single-file coding but weak agentic terminal work. Without an overall score, they stay basic.
- **Mistral Large 4 is basic.** It's Mistral's most expensive model but scores 24, below Mistral 5 Flash (37). The tiers follow the benchmark, not the price or the name.
- **Classification promotes strong to frontier.** A user who says "must stay frontier" for a ticket-tagging job can still be moved to a strong model like GPT-6.2 Sol. This is deliberate: for an easy task, a frontier model adds cost without adding accuracy.
- **Thresholds (55 and 35).** They split the scored models into three groups that match each provider's own flagship/mid/small lineup for most providers. A different cut-off would move borderline models such as GPT-6.2 Sol (54) and Claude Haiku 5.5 (34).
- **Reasoning effort.** Artificial Analysis scores each model at a specific effort setting (e.g. "Max" or "High"). Users running lower effort get somewhat lower quality; the tiers assume the benchmarked setting.

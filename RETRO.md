# Retrospective

## 1. The hardest bug, and how I found it

The hardest bug was a CI failure that didn't happen on my laptop. On Day 2 I added GitHub Actions to run lint, type-check and tests on every push. The first run went red on type-check: `src/app/layout.tsx: Cannot find name 'LayoutProps'`. On my machine, `npm run typecheck` passed.

**What I suspected:** first, a missing import, but I hadn't written `LayoutProps` myself; it came from the Next.js template and there was no import for it anywhere. Then I suspected a TypeScript version difference between my laptop and the CI machine, but CI installs exactly the versions in `package-lock.json` with `npm ci`, so that didn't fit either.

**What I tried:** I looked at where `LayoutProps` is defined. It isn't in any file in the repo: Next.js *generates* route types into the hidden `.next/types` folder whenever `next dev` or `next build` runs. I had run `npm run dev` on Day 1, so my laptop had those files. `.next/` is in `.gitignore`, so GitHub's fresh machine never had them.

**What worked:** to prove it, I simulated a fresh machine locally: deleted `.next` and ran `tsc --noEmit`. Same error. The fix was to generate the types before checking them: the `typecheck` script became `next typegen && tsc --noEmit`. I tested it again with `.next` deleted, pushed, and CI went green.

**What I took from it:** CI always starts from a clean checkout, so anything generated locally and git-ignored has to be regenerated as a step. Since then, before trusting a CI fix, I reproduce the clean state first. The same idea caught a second bug on Day 6: Next.js 16 refused to pre-build the shared-report page because it reads the database, and I only saw it in a production build, not in dev.

## 2. A decision I reversed

I planned to use **Groq (gpt-oss-20b)** for the plain-English intake. It was the cheapest per token in my own price table ($0.17 / $0.36 per 1M tokens), it's an open-weight model, and its API is OpenAI-compatible, so the code was simple. I built and tested the whole intake route around it.

On Day 6, when it was time to create the production API key, I couldn't sign in to the Groq console. The deadline was the next day, so I had to decide quickly: keep debugging a sign-in, or switch.

**What changed my mind:** the intake's quality depends on the prompt and the validation, not much on which small model runs it. Extraction into a fixed schema is an easy task, and every reply is validated and reviewed anyway. I already had a Google AI Studio account, and Gemini 3.5 Flash-Lite was in my price table. It's more expensive per token ($0.30 / $2.50), so the worst-case cost per call went from about $0.001 to about $0.006, which means the $2/day cap allows ~340 calls instead of ~1,700. That's still plenty for a lead-generation tool.

Instead of replacing Groq, I put both behind one function (`src/lib/server/llm.ts`) that uses whichever key is configured, with Gemini preferred. Checking Google's docs also changed *how* I called it: the new AI Studio key type is documented with the `x-goog-api-key` header on Gemini's native API, so I used that instead of Gemini's OpenAI-compatible endpoint, which I couldn't confirm for that key type.

A smaller reversal on the same feature: the first review panel showed a "list price today" for each extracted workload. I removed it because the brief says to review extracted fields *before* any cost is calculated, and a price on screen anchors people before they've checked the numbers.

## 3. How the intake prompt evolved

The first version of the prompt had one rule for models: list the 19 model ids the calculator can price, and "if the user names a model that is not listed, pick the closest one from the same provider and mark it as inferred". It passed my tests, because the tests only check that the output is valid, not that it's sensible.

**The input that broke it** (live site, Day 6): *"We get about 5k requests a day on GPT-4o for customer chat. We use Claude a lot for our coding assistant. Summaries of 300 sales calls a week, roughly 70% of the prompt is the same instructions."*

The output was valid JSON and passed validation, which is what made it dangerous:
- **GPT-4o → GPT-6.3 Astra**, OpenAI's most expensive flagship ($8 / $40 per 1M tokens). "Closest" was too vague, so the model picked the newest flagship. The current cost, and so the savings, came out inflated: exactly the kind of number that makes an engineer stop trusting the tool.
- **"Claude a lot" → 3,000 requests/month**, an arbitrary figure (at least marked as guessed).
- Volume conversions were right (5k/day → 150,000/month; 300/week → 1,290/month), and the 70% prefix was read correctly.

It also exposed a UI bug: the review panel showed "70% / 0% **guessed**" for the prefix and batch shares together, so the 70% I had *stated* looked guessed.

**How I fixed it:**
1. Each model in the prompt now carries its tier (flagship / mid / small), and the prompt says to map unlisted models **by role, never just to the newest flagship**: mini/nano/flash/lite/haiku → small; older general-purpose models like GPT-4o or Claude 3.5 Sonnet → the cheaper mid model; flagship only if the user names a top model. The model must also say in `notes` which model it mapped to.
2. No volume stated → a fixed round default (10,000/month), marked as guessed, with a note asking for the real number.
3. One row and one badge per field in the review panel.
4. A test now checks that the prompt includes the tiers and the "never just the flagship" rule, so a later edit can't silently remove it.

**After the fix** (same input, re-run on the live site): GPT-4o now maps to **GPT-6.2 Sol** (a mid model), marked as guessed, and the notes say "Mapped GPT-4o to GPT-6.2 Sol and generic Claude mentions to Claude Sonnet 5.6". "Claude a lot" now shows **10,000 requests/month**, marked as guessed. The stated 70% prefix no longer shows a "guessed" badge.

**What's still imperfect:** on the second run, the model used the default token counts (4,000 / 800) and the 30% prefix for the coding workload but didn't mark them as guessed, although the first run did, and the note didn't ask for the real volume. The model doesn't report its own guesses reliably. Because of that, the review step shows every field with its value, not just the badged ones, and the form stays fully editable. A next step would be to compare the extracted values with the prompt's default table in code and add the badge there, instead of trusting the model to flag them.

The lesson: schema validation proves the output is *well-formed*, not that it's *right*. The real safety net is the human review step, so the prompt's job is to make guesses sensible and visible.

## 4. How I used AI coding tools

**Tools:** Claude (chat assistant) throughout the week. I didn't use an in-editor autocomplete tool.

**What I used it for:**
- Breaking the brief into a 6-day plan, and explaining LLM pricing concepts I didn't know (tokens, cached input, batch, why levers must be applied in sequence). I come from Java backend work and had never used TypeScript, Next.js or an LLM API.
- Drafting code in small, tested pieces: the types, the cost engine and its tests, the form and results page, the API routes, the database schema, and the intake. It also drafted the documentation, which I reviewed and edited.
- Explaining errors and walking me through Git, CI, Vercel and Supabase setup step by step.

**What I didn't trust it with:**
- **Prices and benchmark scores.** I checked the official pricing pages myself and recorded the date for each provider. My own check found the OpenAI cache-write columns its first draft had missed.
- **Secrets.** Keys went only into Vercel's environment variables. When I accidentally showed a Gemini key in a screenshot, I deleted that key and made a new one.
- **"It works" claims.** I ran the checks, opened the live site in incognito, tested the intake with my own descriptions, and ran Lighthouse myself.

**Times it was wrong and I caught it:**
1. It said OpenAI cache writes had "no extra charge". I saw "30m write" and "12h write" columns on the pricing page (1.25× and 2.5× the input price). We fixed the pricing and added cache writes to the engine.
2. Its first install command failed with an `ERESOLVE` conflict: the latest Vitest needs `@types/node` 22+.
3. Its README template used `<App Name>` as a placeholder, which GitHub hid as an HTML tag, so my title showed as "— LLM Cost Optimizer".
4. Its first Gemini pricing draft said none of the four models had a cache storage fee; re-checking showed Gemini 3.5 Flash-Lite has one.
5. Its first intake prompt mapped GPT-4o to the most expensive flagship (question 3). I only found that by testing on the live site with my own words.

## 5. Self-rating (1–10)

- **Discipline: 10/10** — I committed on all 6 days, wrote every build-log entry in the required format on the day itself, kept CI green, and when I fell behind mid-week I recovered the plan by working long Days 5 and 6 instead of cutting scope: all six MVP features shipped on time.
- **Code quality: 8/10** — The engine is pure, typed and covered by 29 tests, but I leaned heavily on AI-drafted code in a language I was learning, and I'm still building fluency in reading every line on my own.
- **Design sense: 8/10** — The UI is clean, accessible and scores 100 on Lighthouse, but it's functional rather than distinctive.
- **Problem-solving: 8/10** — I reproduced issues before fixing them (the CI types bug, the intake mapping), and switched providers quickly when Groq blocked me instead of losing hours.
- **Product thinking: 9/10** — Sourced prices, honest small-savings messages and the share loop came from thinking about what makes an engineer trust the number, but I validated it with real users late in the week.
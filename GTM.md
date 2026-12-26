# Go-To-Market

## Target user

**The founding engineer or Head of Engineering at a seed-to-Series-B SaaS startup (10–100 people) that has an LLM feature in production and spends roughly $2,000–$50,000 a month on LLM APIs.** They chose a model at launch, it worked, and nobody has looked at the bill since. They own the API keys, so they can act on a recommendation the same day.

## The moment they need this

The **monthly provider invoice jumps** after a feature launch or a usage spike, and someone (the CEO, finance, or an investor update) asks "why is our AI bill $8k now?". Second trigger: a provider announces a new, cheaper model or a price change, and they wonder whether to switch.

What they type into Google or ask an assistant: *"reduce OpenAI API cost"*, *"Claude vs GPT price per million tokens"*, *"LLM cost calculator"*, *"is prompt caching worth it"*, *"cheapest model for classification"*.

## Where they spend time

- **Hacker News**: Show HN, and comment threads on every model or price launch
- **Reddit**: r/LLMDevs, r/LocalLLaMA, r/OpenAI, r/ClaudeAI, r/SaaS
- **X**: AI-engineer circles around provider dev-rel accounts; replies under pricing announcements
- **Newsletters and podcasts**: Latent Space, TLDR AI, Ben's Bites, The Pragmatic Engineer
- **Discord servers**: Latent Space, and the official OpenAI and Anthropic developer communities
- **Indie Hackers and LinkedIn**, for founders who write publicly about their AI costs

## First 100 users in 30 days, no paid budget

| Week | Action | Target |
|---|---|---|
| 1 | Run the tool on the 3 interviewees' real workloads and ask each for 2 intros. DM 30 founders who've posted about AI costs on LinkedIn or X, each with a **pre-filled shared report** for a workload like theirs. | 25 users |
| 2 | **Show HN: "Free LLM cost calculator — every price links to its source."** Sourcing is the hook, because HN distrusts unsourced claims. Reply to every comment within the hour. Cross-post a teardown ("we cut a support bot's bill 90% on paper; here's the maths") to r/LLMDevs. | +45 |
| 3 | **Price-change watch:** the day any provider changes prices, post the before/after maths as a thread with a shared-report link. These threads travel because they're timely. | +20 |
| 4 | Offer 10 free "cost teardowns" in Latent Space and Indie Hackers communities; publish the anonymised results as a post that links back to the tool. | +15 |

Every shared report carries an Open Graph image with the savings figure, so each share is an ad. The share link is the built-in growth loop.

## A channel only Meterline can use

Meterline routes real traffic for its customers, so it sees **anonymised, aggregate data on what teams actually spend per task type and which cheaper models they switch to successfully**. No calculator competitor has that. A monthly **"LLM Cost Index"** (median cost per 1,000 support chats, per classification job and so on, with the share of teams that downgraded without quality complaints) would be unique, citable content for journalists and newsletters. Every chart in it links to "check your own stack". Meterline can also send the tool to its existing customers' engineers as a **"share with a friend"** link in its invoices and dashboard.

## What good week-1 numbers look like

| Metric | Good week 1 |
|---|---|
| Visitors | 1,000 |
| Completed reports | 250 (25% of visitors) |
| Reports with ≥ $1,000/month savings | 60 |
| Share links created | 40 |
| Emails captured | 25 |
| Calls booked with Meterline | 3 |

If visitors arrive but fewer than 15% complete a report, the form is the problem; if reports are high but almost nobody qualifies for a call, we're reaching hobbyists instead of funded teams, so the channels need to change.

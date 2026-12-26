# Customer Conversations

**Honest note:** I completed 2 conversations before the deadline, not the 3 required, and only one of them is with someone whose company pays for LLM usage. Most people in my network use flat-rate chat subscriptions (ChatGPT, Claude) rather than pay-per-token APIs. That is itself a finding: this tool's real audience is the engineer who owns the API key and sees token-level usage, not everyone who uses AI. Conversation 1 quotes are verbatim; conversation 2 was a short WhatsApp exchange, and I didn't capture verbatim quotes, so it is paraphrased and marked as such.

## 1. Prakhar — non-technical ChatGPT user (pays for a subscription himself)

- **Date / format:** 2026-12-26, conversation with a friend, tool shared during the chat
- **Approximate monthly LLM spend:** $0 on APIs; pays for a ChatGPT subscription himself
- **What he uses LLMs for:** writing emails, understanding topics and brainstorming; he doesn't build software with LLMs

**Direct quotes**
> "I don't pay for any LLM APIs. I pay for a ChatGPT subscription myself, but I think that's different from paying to use an API."

> "I'd want to see why it recommended that model, what quality trade-off I might notice, and whether the savings are an estimate or something guaranteed. I'd probably try it on a few requests before switching everything."

> "I don't know how many API requests I make or how many tokens are in them, and I don't know my current model's exact name. It would help to have a plain-language guide or let me enter a monthly bill instead."

**Most surprising thing he said:** He understood the savings breakdown immediately but couldn't fill in the form: request counts, token counts and model names mean nothing to a non-technical user.

**What it changed in my product:** It confirmed why the plain-English intake exists (describe usage instead of knowing token counts), and that the results must say clearly that savings are estimates; the FAQ now says to test a recommended model on a sample of real traffic before switching. It also showed who the tool is not for: subscription users have nothing to optimise per token. Next on the list from his feedback: an "I only know my monthly bill" option that estimates volume from the invoice amount.

## 2. Aryan Product manager — large online used-car marketplace (company pays for LLM usage)

- **Date / format:** 2026-12-26, WhatsApp
- **Approximate monthly LLM spend:** not known to him; paid centrally by the company
- **What they use LLMs for:** not shared in detail. When he tried the tool, he used the built-in example workload rather than his team's real numbers.

**Paraphrased (not verbatim)**
- His company pays for the models; he doesn't see the bill himself.
- He didn't know whether his company uses prompt caching or batch APIs.
- He would trust the tool because he knows me, but before acting on it he'd need to check his own use case's edge cases thoroughly, and he'd want evidence that the company behind the tool has worked for other teams: past performance.

**Most surprising thing he said:** A product manager at a company that pays for LLMs didn't know whether caching or batch were in use. The person who feels the cost isn't the person who controls the settings.

**What it changed in my product:** It sharpened the target user in GTM.md: the engineer who owns the API keys, not only the manager who notices the bill. It also showed that trust needs proof beyond sourced prices: every option already shows its quality tier and trade-off, and the next step is a "teams like yours saved X" section once real results exist, which is what he asked for when he said "past performance".
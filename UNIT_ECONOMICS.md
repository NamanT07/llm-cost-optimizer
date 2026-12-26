# Unit Economics

All numbers are assumptions for a first model. The point is to show which numbers matter, not to predict them.

## What a converted customer is worth to Meterline

**Assumptions:**
- A typical qualified lead spends **$8,000/month** at list price today.
- After switching models and turning on caching, they still route **$3,000/month of list-price usage** through Meterline. The savings tool shrinks the bill, and Meterline earns on what's left.
- Meterline sells at **20% off list** (the brief's committed-capacity discount) and buys capacity at about **32% off list**, so it keeps **12% of list** as gross margin.
- **12-month contracts**, with **75% renewing**.

| | Per month | Per year |
|---|---|---|
| Customer's list-price usage | $3,000 | $36,000 |
| Meterline revenue (80% of list) | $2,400 | **$28,800** |
| Meterline gross profit (12% of list) | $360 | **$4,320** |

**Lifetime:** with 75% annual renewal, the expected customer lifetime is 1 / 0.25 = **4 years**, so lifetime gross profit (LTV) ≈ $4,320 × 4 = **$17,280**, and lifetime revenue ≈ $115,000.

**Rule I'll use:** CAC must stay under **one third of LTV**, i.e. **≤ $5,760** per paying customer.

## Funnel conversion (base case)

| Step | Rate | Per 1,000 reports |
|---|---|---|
| Report completed | — | 1,000 |
| Savings ≥ $1,000/month (qualified) | 25% | 250 |
| Call booked | 8% of qualified | 20 |
| Paying customer | 20% of calls | 4 |

So **report → paying ≈ 0.4%: one customer per 250 reports.**

## CAC per channel (monthly)

| Channel (from GTM.md) | Monthly cost | Reports | Customers | CAC |
|---|---|---|---|---|
| Community posts (HN, Reddit, X, Discord) | $2,000 (10 h/week founder time at $50/h) | 300 | 1.2 | **$1,670** |
| Shared-report loop | ~$50 (hosting) | 100 | 0.4 | **$125** |
| Content / comparison pages | $1,500 (writer) | 150 | 0.6 | **$2,500** |
| Meterline LLM Cost Index + customer referrals | $1,000 (analyst time) | 150 | 0.9* | **$1,110** |
| Paid LinkedIn (later test) | $3,000 | 120 | 0.48 | **$6,250** |

*Referral and Index visitors are warmer, so I assume 1.5× the base conversion.

Every organic channel is well under the $5,760 limit. **Paid LinkedIn isn't profitable at base conversion:** it costs $3,000 ÷ 120 = **$25 per report**, so CAC = $25 ÷ (report → paying rate). To get CAC under $5,760, report → paying must be at least $25 ÷ $5,760 ≈ **0.44%**, and I'd want **0.6%** for a safety margin, before spending on ads. For example, a 10% call-booking rate with a 24% close rate gets there (25% × 10% × 24% = 0.6%).

## What has to be true for $1M ARR in 18 months

Here ARR means **Meterline revenue from customers sourced by the tool**.

- $1,000,000 ÷ $28,800 per customer = **35 active customers** at month 18.
- With some churn and a slow start, that's about **45 customers won** over 18 months.
- At 250 reports per customer, that's **11,250 reports**, or about **625 reports a month** (~21 a day).
- At a 25% visitor-to-report rate: **2,500 visitors a month** on average, ramping from ~1,000 to ~4,000.

**What would have to be true:**
1. Qualified leads are real teams: ≥ 25% of reports show ≥ $1,000/month savings.
2. **≥ 8% of qualified reports book a call, and ≥ 20% of calls close.** This is the riskiest assumption, and the first one I'd measure (see METRICS.md).
3. Customers keep ≥ $3,000/month of list usage after optimising, so Meterline still has something to sell.
4. Organic channels plus the share loop deliver ~2,500 visitors a month without paid spend.

If call → paying is 10% instead of 20%, the tool needs twice the traffic (5,000 visitors a month) for the same result. That's still plausible with the Cost Index, but it's the number that decides whether this channel is worth Meterline's sales time.

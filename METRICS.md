# Metrics

People use a cost calculator a few times a year: when the bill jumps, or a new model launches. So daily or weekly active users would mislead. What matters is whether the tool produces **conversations Meterline can sell to**.

## North Star metric

**Qualified leads per week:** completed reports showing at least **$1,000/month** in savings where the visitor leaves an email.

Why this one:
- It's the point where **value to the user** (they found real savings) meets **value to Meterline** (a reachable team with enough spend to be worth a call).
- It ignores hobbyists checking a $20 bill, who are welcome but not the business.
- It's measurable from day 1 with the data we already store (`leads.kind`, plus the savings in each report).

## Three input metrics

1. **Report completion rate:** visitors who reach a results page with at least one workload. It tells us whether the form and the AI intake are easy enough. Target ≥ 25%.
2. **Share rate and shared-link visits:** share links created per completed report, and new visitors arriving through `/r/<id>` links. This is the growth loop. Target: 10% of reports shared, each bringing ≥ 2 visits.
3. **Email capture rate on qualified reports:** emails ÷ reports with ≥ $1,000/month savings. It tells us whether the results are convincing enough to act on. Target ≥ 15%.

North Star ≈ visitors × completion rate × share of reports that qualify × capture rate. Each input maps to a part of the product I can change: the form, the share link, the results page.

## What I'd instrument first

A small `events` table in Supabase (or Vercel Web Analytics custom events), written by the existing API routes plus one browser call:

| Event | Properties |
|---|---|
| `visit` | referrer, `/r/<id>` if arriving from a share link |
| `report_viewed` | savings band, number of workloads, whether intake was used |
| `intake_used` | success / fallback reason |
| `share_created` | report id |
| `lead_submitted` | kind (save_report / call / price_alert), spend band |
| `call_booked` | from Meterline's CRM, joined on email |

Most of this is already stored: reports, leads and LLM usage. The missing pieces are visit and report-view counts, which make the rates calculable.

## What would make me change direction

After 4 weeks and at least **1,000 completed reports**:
- **Fewer than 2% of qualified reports book a call** → the tool attracts curious engineers who don't buy. I'd change the offer (e.g. a free cost audit instead of a "sales call") or target larger teams through Meterline's own channels instead of public communities.
- **Report completion under 15%** → the input is too much work. I'd make the AI intake the default and the form secondary.
- **Fewer than 15% of reports show ≥ $1,000/month savings** → we're reaching the wrong audience (too small), so I'd shift channels towards funded-startup communities.

import { ROUTING_EASY_SHARE, type Lever, type Report } from "@/lib/engine";
import { formatUSD } from "@/lib/workload";

const LEVER_LABELS: Record<Lever, string> = {
  downgrade: "Cheaper model that meets your bar",
  caching: "Prompt caching",
  batch: "Batch API for work that can wait",
  routing: "Route easy requests to a small model",
  commitment: "Meterline committed capacity (20%)",
};

/** Below this, we say the spend is already healthy instead of inventing savings. */
const SMALL_SAVINGS = 50;
/** Above this, a conversation with Meterline is worth it. */
const BIG_SAVINGS = 1000;

export function Results({ report }: { report: Report }) {
  const maxLever = Math.max(...Object.values(report.savingsByLever), 0.01);
  const pct =
    report.currentMonthly > 0
      ? Math.round((report.monthlySavings / report.currentMonthly) * 100)
      : 0;

  return (
    <section
      aria-labelledby="results-heading"
      aria-live="polite"
      className="space-y-8"
    >
      <h2 id="results-heading" className="text-2xl font-bold text-slate-900">
        Your savings
      </h2>

      <dl className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <dt className="text-sm text-slate-700">You spend now</dt>
          <dd className="text-3xl font-bold text-slate-900">
            {formatUSD(report.currentMonthly)}
            <span className="text-base font-normal text-slate-700">/mo</span>
          </dd>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <dt className="text-sm text-slate-700">You could spend</dt>
          <dd className="text-3xl font-bold text-slate-900">
            {formatUSD(report.optimisedMonthly)}
            <span className="text-base font-normal text-slate-700">/mo</span>
          </dd>
        </div>
        <div className="rounded-lg bg-emerald-800 p-4 text-white shadow-sm">
          <dt className="text-sm">You save per year</dt>
          <dd className="text-3xl font-bold">
            {formatUSD(report.annualSavings)}
            <span className="block text-base font-normal">
              {pct}% of your bill
            </span>
          </dd>
        </div>
      </dl>

      {report.monthlySavings < SMALL_SAVINGS && (
        <p className="rounded-lg bg-slate-100 p-4 text-slate-900">
          You&apos;re already spending well. The savings we found are small
          (under {formatUSD(SMALL_SAVINGS)} a month), so there&apos;s no need to
          change anything yet. Check again when your usage grows.
        </p>
      )}
      {report.monthlySavings >= BIG_SAVINGS && (
        <p className="rounded-lg bg-blue-50 p-4 text-slate-900 ring-1 ring-blue-200">
          <strong>That&apos;s a big number.</strong> Meterline can help you
          capture these savings, including the committed-capacity discount.
        </p>
      )}

      <div>
        <h3 className="mb-3 text-lg font-semibold text-slate-900">
          Where the savings come from
        </h3>
        <ul className="space-y-3">
          {(Object.keys(LEVER_LABELS) as Lever[]).map((lever) => {
            const saved = report.savingsByLever[lever];
            return (
              <li key={lever}>
                <div className="flex justify-between text-sm text-slate-800">
                  <span>{LEVER_LABELS[lever]}</span>
                  <span className="font-semibold">{formatUSD(saved)}/mo</span>
                </div>
                <div
                  className="mt-1 h-3 rounded bg-slate-200"
                  role="presentation"
                >
                  <div
                    className="h-3 rounded bg-emerald-700"
                    style={{
                      width: `${Math.max(0, (saved / maxLever) * 100)}%`,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-slate-700">
          Applied in this order, each on what&apos;s left after the previous
          one, so nothing is counted twice: cheaper model → caching → batch →
          routing → commitment. Routing is only used when you keep your current
          model, and assumes {Math.round(ROUTING_EASY_SHARE.chat * 100)}% of
          chat, {Math.round(ROUTING_EASY_SHARE.rag * 100)}% of RAG and
          summarisation, and {Math.round(ROUTING_EASY_SHARE.code * 100)}% of
          code and agentic requests are easy enough for the provider&apos;s
          smallest model.
        </p>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold text-slate-900">
          Workload by workload
        </h3>
        <div className="space-y-4">
          {report.lines.map((line, i) => (
            <article
              key={line.lineId}
              className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200"
            >
              <h4 className="font-semibold text-slate-900">
                Workload {i + 1}: {line.currentModel.name} →{" "}
                {line.recommendedModel.name}
              </h4>
              <p className="mt-1 text-slate-800">{line.reason}</p>
              <p className="mt-2 text-sm text-slate-800">
                {formatUSD(line.currentCost)}/mo →{" "}
                <strong>{formatUSD(line.optimisedCost)}/mo</strong> · saves{" "}
                <strong className="text-emerald-800">
                  {formatUSD(line.currentCost - line.optimisedCost)}/mo
                </strong>
              </p>

              {line.alternatives.length > 0 && (
                <table className="mt-3 w-full text-left text-sm">
                  <caption className="sr-only">
                    Top three models that meet your quality requirement
                  </caption>
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-700">
                      <th scope="col" className="py-1 pr-2 font-medium">
                        Top options
                      </th>
                      <th scope="col" className="py-1 pr-2 font-medium">
                        Quality tier
                      </th>
                      <th
                        scope="col"
                        className="py-1 pr-2 text-right font-medium"
                      >
                        Cost/mo
                      </th>
                      <th scope="col" className="py-1 font-medium">
                        Trade-off
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {line.alternatives.map((alt) => (
                      <tr
                        key={alt.model.id}
                        className="border-b border-slate-100 align-top"
                      >
                        <td className="py-1 pr-2 text-slate-900">
                          {alt.model.name}
                        </td>
                        <td className="py-1 pr-2 capitalize text-slate-900">
                          {alt.tier}
                        </td>
                        <td className="py-1 pr-2 text-right text-slate-900">
                          {formatUSD(alt.monthlyCost)}
                        </td>
                        <td className="py-1 text-slate-800">{alt.tradeOff}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </article>
          ))}
        </div>
      </div>

      <p className="text-sm text-slate-700">
        Prices are official list prices checked in December 2026. See
        PRICING_SOURCES.md and MODEL_TIERS.md in the project repository for
        every source and assumption.
      </p>
    </section>
  );
}

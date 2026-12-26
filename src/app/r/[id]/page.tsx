import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Results } from "@/components/Results";
import { buildReport } from "@/lib/engine";
import { getReportLines } from "@/lib/server/reports";
import { formatUSD } from "@/lib/workload";

// Each report is loaded from the database when it's opened (not pre-built),
// so link previews and the page always show the saved workload.
export const instant = false;

/**
 * Public, shareable report. Only workload lines are stored, never email or
 * company, so nothing personal can leak through this page. Savings are
 * recalculated with today's prices on every view.
 */
export async function generateMetadata(
  props: PageProps<"/r/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  const lines = await getReportLines(id);
  if (!lines) return { title: "Report not found — TokenTrim" };
  const report = buildReport(lines);
  const title = `This team could save ${formatUSD(report.annualSavings)}/year on LLM APIs`;
  const description = `From ${formatUSD(report.currentMonthly)}/mo to ${formatUSD(
    report.optimisedMonthly,
  )}/mo with cheaper models, caching, batch and routing. Check your own stack free.`;
  return {
    title: `${title} — TokenTrim`,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedReportPage(props: PageProps<"/r/[id]">) {
  const { id } = await props.params;
  const lines = await getReportLines(id);
  if (!lines) notFound();
  const report = buildReport(lines);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">
        TokenTrim · shared report
      </p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">
        LLM cost report: {lines.length} workload{lines.length > 1 ? "s" : ""}
      </h1>
      <p className="mt-2 text-slate-800">
        Someone shared their LLM workload with you. Personal details are never
        included in shared reports.
      </p>
      <div className="mt-8">
        <Results report={report} />
      </div>
      <Link
        href="/"
        className="mt-10 inline-block rounded-md bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900"
      >
        Check your own LLM bill — free
      </Link>
    </main>
  );
}

import { OptimizerLoader } from "@/components/OptimizerLoader";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <header className="mb-10 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">
          TokenTrim · free LLM cost check
        </p>
        <h1 className="mt-2 text-4xl font-bold text-slate-900">
          Find out how much you&apos;re overpaying for LLM APIs
        </h1>
        <p className="mt-4 text-lg text-slate-800">
          Describe your workloads below. We compare 19 models across 6 providers
          and show which cheaper models meet your quality bar, plus the caching,
          batch and routing savings you&apos;re missing. Every price comes from
          an official pricing page.
        </p>
      </header>
      <OptimizerLoader />
    </main>
  );
}

"use client";

import { useState } from "react";
import type { Report } from "@/lib/engine";
import { leadKindFor, SPEND_BANDS } from "@/lib/leads";
import type { WorkloadLine } from "@/lib/types";
import { formatUSD } from "@/lib/workload";

const inputClass =
  "mt-1 w-full rounded-md border border-slate-400 bg-white px-3 py-2 text-slate-900 focus:outline-2 focus:outline-blue-700";
const labelClass = "block text-sm font-medium text-slate-800";

const COPY = {
  call: {
    heading: "Capture these savings with Meterline",
    body: "Your workload is big enough that Meterline's routing gateway and committed capacity can save even more. Leave your email and we'll send your report and book a short call.",
    button: "Send my report and book a call",
  },
  save_report: {
    heading: "Save your report",
    body: "Get a link to this report by email, so you can share it with your team.",
    button: "Email me my report",
  },
  price_alert: {
    heading: "Tell me when prices drop for my stack",
    body: "Your setup is already efficient. We'll email you if a price change means you could save more.",
    button: "Alert me about price drops",
  },
} as const;

/** Creates the public share link, then (optionally) captures the visitor's email. */
export function SaveReport({
  lines,
  report,
}: {
  lines: WorkloadLine[];
  report: Report;
}) {
  const kind = leadKindFor(report.monthlySavings);
  const copy = COPY[kind];
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [savedLines, setSavedLines] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const linesKey = JSON.stringify(lines);
  const isStale = savedLines !== linesKey;

  /** Saves the current workload (once per version) and returns its id. */
  async function ensureSaved(): Promise<string | null> {
    if (reportId && !isStale) return reportId;
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(data.error ?? "Couldn't save the report.");
      return null;
    }
    setReportId(data.id);
    setShareUrl(data.url);
    setSavedLines(linesKey);
    return data.id;
  }

  async function onShare() {
    setBusy(true);
    setStatus(null);
    const id = await ensureSaved();
    setBusy(false);
    if (id) setStatus("Share link created.");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setStatus(null);
    const id = await ensureSaved();
    if (!id) {
      setBusy(false);
      return;
    }
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportId: id,
        email: form.get("email"),
        company: form.get("company") || undefined,
        role: form.get("role") || undefined,
        spendBand: form.get("spendBand") || undefined,
        kind,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setStatus(data.error ?? "Something went wrong. Please try again.");
      return;
    }
    setDone(true);
    setStatus(
      data.emailSent
        ? "Done! Check your inbox for your report link."
        : "Saved! We couldn't send the email right now, but your link is below.",
    );
  }

  return (
    <section
      aria-labelledby="save-heading"
      className={`space-y-4 rounded-lg p-5 ring-1 ${
        kind === "call" ? "bg-blue-50 ring-blue-300" : "bg-white ring-slate-200"
      }`}
    >
      <h2 id="save-heading" className="text-xl font-bold text-slate-900">
        {copy.heading}
      </h2>
      <p className="text-slate-800">{copy.body}</p>

      {!done && (
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="lead-email" className={labelClass}>
              Work email
            </label>
            <input
              id="lead-email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="lead-company" className={labelClass}>
              Company (optional)
            </label>
            <input
              id="lead-company"
              name="company"
              maxLength={100}
              autoComplete="organization"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="lead-role" className={labelClass}>
              Role (optional)
            </label>
            <input
              id="lead-role"
              name="role"
              maxLength={100}
              autoComplete="organization-title"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="lead-spend" className={labelClass}>
              Monthly LLM spend (optional)
            </label>
            <select id="lead-spend" name="spendBand" className={inputClass}>
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-emerald-800 px-4 py-2 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60 sm:col-span-2"
          >
            {busy ? "Saving…" : copy.button}
          </button>
        </form>
      )}

      <div className="border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onShare}
          disabled={busy}
          className="rounded-md border border-slate-500 bg-white px-4 py-2 font-medium text-slate-900 hover:bg-slate-100 disabled:opacity-60"
        >
          {shareUrl && !isStale ? "Share link ready" : "Get a shareable link"}
        </button>
        {shareUrl && !isStale && (
          <p className="mt-2 text-sm text-slate-800">
            <a
              href={shareUrl}
              className="break-all font-medium text-blue-800 underline"
            >
              {shareUrl}
            </a>{" "}
            — shows models, volumes and {formatUSD(report.annualSavings)}/year
            savings, never your email.
          </p>
        )}
      </div>

      <p role="status" aria-live="polite" className="text-sm text-slate-900">
        {status}
      </p>
    </section>
  );
}

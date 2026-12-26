"use client";

import { useState } from "react";
import { getModel } from "@/data/models";
import {
  MAX_DESCRIPTION_CHARS,
  type InferableField,
  type IntakeResult,
} from "@/lib/intake";
import { QUALITY_LABELS, TASK_LABELS } from "@/lib/workload";

const EXAMPLE =
  "We run a customer support chatbot on GPT-6.3 Astra, about 40k conversations a month with a long system prompt. We also tag every support ticket overnight, around 200k tickets a month, and cost matters more than quality there.";

/**
 * Describe your usage in plain English -> the server asks an LLM to extract
 * workload lines -> you REVIEW them here before anything is calculated.
 * Any failure sends you to the manual form, which always works.
 */
export function IntakeBox({
  onApply,
}: {
  onApply: (result: IntakeResult) => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<IntakeResult | null>(null);

  async function extract() {
    setBusy(true);
    setError(null);
    setDraft(null);
    const res = await fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: text }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (!res || !res.ok) {
      setError(
        data.error ??
          "The AI helper isn't available right now. Please use the form.",
      );
      return;
    }
    setDraft(data as IntakeResult);
  }

  function guessed(lineId: string, field: InferableField) {
    return draft?.inferred[lineId]?.includes(field) ? (
      <span className="ml-1 rounded bg-amber-100 px-1 text-xs font-medium text-amber-900">
        guessed
      </span>
    ) : null;
  }

  return (
    <section
      aria-labelledby="intake-heading"
      className="mb-6 rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200"
    >
      <h3 id="intake-heading" className="font-semibold text-slate-900">
        Describe your usage in plain English (optional)
      </h3>
      <label
        htmlFor="intake-text"
        className="mt-1 block text-sm text-slate-800"
      >
        We&apos;ll fill in the form for you. You can review and edit everything
        before it&apos;s used.
      </label>
      <textarea
        id="intake-text"
        rows={4}
        maxLength={MAX_DESCRIPTION_CHARS}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={EXAMPLE}
        className="mt-2 w-full rounded-md border border-slate-400 p-2 text-slate-900 focus:outline-2 focus:outline-blue-700"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={extract}
          disabled={busy || text.trim().length < 10}
          className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {busy ? "Reading…" : "Fill the form for me"}
        </button>
        <button
          type="button"
          onClick={() => setText(EXAMPLE)}
          className="text-sm text-blue-800 underline underline-offset-2"
        >
          Use an example
        </button>
        <span className="ml-auto text-xs text-slate-700">
          {text.length}/{MAX_DESCRIPTION_CHARS}
        </span>
      </div>

      <p role="status" aria-live="polite" className="mt-2 text-sm text-red-800">
        {error}
      </p>

      {draft && (
        <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
          <h4 className="font-semibold text-slate-900">
            Check what we understood
          </h4>
          {draft.notes && (
            <p className="text-sm text-slate-800">{draft.notes}</p>
          )}
          {draft.lines.map((line, i) => (
            <dl
              key={line.id}
              className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-md bg-slate-50 p-3 text-sm"
            >
              <dt className="col-span-2 font-medium text-slate-900">
                Workload {i + 1}
              </dt>
              <dt className="text-slate-700">Model</dt>
              <dd className="text-slate-900">
                {getModel(line.modelId).name}
                {guessed(line.id, "modelId")}
              </dd>
              <dt className="text-slate-700">Task</dt>
              <dd className="text-slate-900">
                {TASK_LABELS[line.taskType]}
                {guessed(line.id, "taskType")}
              </dd>
              <dt className="text-slate-700">Quality</dt>
              <dd className="text-slate-900">
                {QUALITY_LABELS[line.quality]}
                {guessed(line.id, "quality")}
              </dd>
              <dt className="text-slate-700">Requests/month</dt>
              <dd className="text-slate-900">
                {line.requestsPerMonth.toLocaleString("en-US")}
                {guessed(line.id, "requestsPerMonth")}
              </dd>
              <dt className="text-slate-700">Input tokens per request</dt>
              <dd className="text-slate-900">
                {line.avgInputTokens.toLocaleString("en-US")}
                {guessed(line.id, "avgInputTokens")}
              </dd>
              <dt className="text-slate-700">Output tokens per request</dt>
              <dd className="text-slate-900">
                {line.avgOutputTokens.toLocaleString("en-US")}
                {guessed(line.id, "avgOutputTokens")}
              </dd>
              <dt className="text-slate-700">Repeated prompt prefix</dt>
              <dd className="text-slate-900">
                {Math.round(line.cachedPrefixShare * 100)}%
                {guessed(line.id, "cachedPrefixShare")}
              </dd>
              <dt className="text-slate-700">Can wait 24 hours</dt>
              <dd className="text-slate-900">
                {Math.round(line.batchableShare * 100)}%
                {guessed(line.id, "batchableShare")}
              </dd>
            </dl>
          ))}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                onApply(draft);
                setDraft(null);
              }}
              className="rounded-md bg-emerald-800 px-4 py-2 font-semibold text-white hover:bg-emerald-900"
            >
              Use these in the form
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-md border border-slate-500 px-4 py-2 font-medium text-slate-900 hover:bg-slate-100"
            >
              Discard
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

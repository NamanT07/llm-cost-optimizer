"use client";

import { MODELS } from "@/data/models";
import type { Provider, WorkloadLine } from "@/lib/types";
import { QUALITY_LABELS, TASK_LABELS } from "@/lib/workload";

const PROVIDER_LABELS: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

interface Props {
  lines: WorkloadLine[];
  onChange: (lines: WorkloadLine[]) => void;
  onAdd: () => void;
}

const inputClass =
  "mt-1 w-full rounded-md border border-slate-400 bg-white px-3 py-2 text-slate-900 focus:outline-2 focus:outline-blue-700";
const labelClass = "block text-sm font-medium text-slate-800";

/** Turns text from an input into a safe, non-negative number. */
function toNumber(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function WorkloadForm({ lines, onChange, onAdd }: Props) {
  function update(index: number, patch: Partial<WorkloadLine>) {
    onChange(lines.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function remove(index: number) {
    onChange(lines.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-6">
      {lines.map((line, i) => {
        const p = `line-${line.id}`; // prefix for unique input ids
        return (
          <fieldset
            key={line.id}
            className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm"
          >
            <legend className="px-1 text-base font-semibold text-slate-900">
              Workload {i + 1}
            </legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor={`${p}-model`} className={labelClass}>
                  Current model
                </label>
                <select
                  id={`${p}-model`}
                  className={inputClass}
                  value={line.modelId}
                  onChange={(e) => update(i, { modelId: e.target.value })}
                >
                  {(Object.keys(PROVIDER_LABELS) as Provider[]).map(
                    (provider) => (
                      <optgroup
                        key={provider}
                        label={PROVIDER_LABELS[provider]}
                      >
                        {MODELS.filter((m) => m.provider === provider).map(
                          (m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ),
                        )}
                      </optgroup>
                    ),
                  )}
                </select>
              </div>

              <div>
                <label htmlFor={`${p}-task`} className={labelClass}>
                  Task type
                </label>
                <select
                  id={`${p}-task`}
                  className={inputClass}
                  value={line.taskType}
                  onChange={(e) =>
                    update(i, {
                      taskType: e.target.value as WorkloadLine["taskType"],
                    })
                  }
                >
                  {Object.entries(TASK_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`${p}-quality`} className={labelClass}>
                  Quality requirement
                </label>
                <select
                  id={`${p}-quality`}
                  className={inputClass}
                  value={line.quality}
                  onChange={(e) =>
                    update(i, {
                      quality: e.target.value as WorkloadLine["quality"],
                    })
                  }
                >
                  {Object.entries(QUALITY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`${p}-requests`} className={labelClass}>
                  Requests per month
                </label>
                <input
                  id={`${p}-requests`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1000}
                  className={inputClass}
                  value={line.requestsPerMonth}
                  onChange={(e) =>
                    update(i, {
                      requestsPerMonth: Math.round(toNumber(e.target.value)),
                    })
                  }
                />
              </div>

              <div>
                <label htmlFor={`${p}-input`} className={labelClass}>
                  Avg input tokens per request
                </label>
                <input
                  id={`${p}-input`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  className={inputClass}
                  value={line.avgInputTokens}
                  onChange={(e) =>
                    update(i, {
                      avgInputTokens: Math.round(toNumber(e.target.value)),
                    })
                  }
                />
              </div>

              <div>
                <label htmlFor={`${p}-output`} className={labelClass}>
                  Avg output tokens per request
                </label>
                <input
                  id={`${p}-output`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  className={inputClass}
                  value={line.avgOutputTokens}
                  onChange={(e) =>
                    update(i, {
                      avgOutputTokens: Math.round(toNumber(e.target.value)),
                    })
                  }
                />
              </div>

              <div>
                <label htmlFor={`${p}-prefix`} className={labelClass}>
                  Repeated prompt prefix (% of input)
                </label>
                <input
                  id={`${p}-prefix`}
                  type="number"
                  min={0}
                  max={100}
                  className={inputClass}
                  value={Math.round(line.cachedPrefixShare * 100)}
                  onChange={(e) =>
                    update(i, {
                      cachedPrefixShare:
                        Math.min(100, toNumber(e.target.value)) / 100,
                    })
                  }
                />
              </div>

              <div>
                <label htmlFor={`${p}-batch`} className={labelClass}>
                  Can wait 24 hours (% of requests)
                </label>
                <input
                  id={`${p}-batch`}
                  type="number"
                  min={0}
                  max={100}
                  className={inputClass}
                  value={Math.round(line.batchableShare * 100)}
                  onChange={(e) =>
                    update(i, {
                      batchableShare:
                        Math.min(100, toNumber(e.target.value)) / 100,
                    })
                  }
                />
              </div>
            </div>

            {lines.length > 1 && (
              <button
                type="button"
                onClick={() => remove(i)}
                className="mt-4 text-sm font-medium text-red-800 underline underline-offset-2 hover:text-red-950"
              >
                Remove workload {i + 1}
              </button>
            )}
          </fieldset>
        );
      })}

      {lines.length < 20 && (
        <button
          type="button"
          onClick={onAdd}
          className="rounded-md border border-slate-500 bg-white px-4 py-2 font-medium text-slate-900 hover:bg-slate-100"
        >
          + Add another workload
        </button>
      )}
    </div>
  );
}

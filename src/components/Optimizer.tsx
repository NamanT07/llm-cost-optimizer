"use client";

import { useEffect, useMemo, useState } from "react";
import { buildReport } from "@/lib/engine";
import type { WorkloadLine } from "@/lib/types";
import type { InferableField, IntakeResult } from "@/lib/intake";
import { emptyLine, parseSavedWorkload, STORAGE_KEY } from "@/lib/workload";
import { IntakeBox } from "./IntakeBox";
import { Results } from "./Results";
import { SaveReport } from "./SaveReport";
import { WorkloadForm } from "./WorkloadForm";

/** Read the saved workload from the browser (falls back to the default). */
function loadSaved(): WorkloadLine[] {
  try {
    return parseSavedWorkload(localStorage.getItem(STORAGE_KEY));
  } catch {
    // Storage can be blocked (e.g. some private modes).
    return parseSavedWorkload(null);
  }
}

/**
 * Holds the workload in React state, saves it to the browser on every change,
 * and recalculates the report instantly (the engine is pure maths).
 * This component only runs in the browser (see OptimizerLoader).
 */
export function Optimizer() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadSaved);
  // Fields the AI guessed, per line id. A badge disappears once the user edits it.
  const [inferred, setInferred] = useState<Record<string, InferableField[]>>(
    {},
  );

  function applyIntake(result: IntakeResult) {
    setLines(result.lines);
    setInferred(result.inferred);
  }

  function onFieldsEdited(lineId: string, fields: string[]) {
    setInferred((prev) =>
      prev[lineId]
        ? {
            ...prev,
            [lineId]: prev[lineId].filter((f) => !fields.includes(f)),
          }
        : prev,
    );
  }

  // Save on every change, so a page reload keeps the user's workload.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore: saving is a convenience, not a requirement.
    }
  }, [lines]);

  const report = useMemo(() => buildReport(lines), [lines]);

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <section aria-labelledby="form-heading">
        <h2
          id="form-heading"
          className="mb-4 text-2xl font-bold text-slate-900"
        >
          Your workload
        </h2>
        <IntakeBox onApply={applyIntake} />
        <WorkloadForm
          lines={lines}
          inferred={inferred}
          onFieldsEdited={onFieldsEdited}
          onChange={setLines}
          onAdd={() => setLines([...lines, emptyLine()])}
        />
      </section>
      <div className="space-y-10">
        <Results report={report} />
        <SaveReport lines={lines} report={report} />
      </div>
    </div>
  );
}

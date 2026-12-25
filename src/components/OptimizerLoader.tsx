"use client";

import dynamic from "next/dynamic";

/**
 * The calculator reads the saved workload from localStorage, which only exists
 * in the browser. Loading it client-side only (ssr: false) means the first
 * render already has the saved data: no flash of default values, no mismatch
 * between server and browser HTML.
 */
export const OptimizerLoader = dynamic(
  () => import("./Optimizer").then((m) => m.Optimizer),
  {
    ssr: false,
    loading: () => <p className="text-slate-800">Loading calculator…</p>,
  },
);

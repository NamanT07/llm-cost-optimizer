import { NextResponse } from "next/server";
import {
  buildSystemPrompt,
  MAX_DESCRIPTION_CHARS,
  parseIntakeOutput,
} from "@/lib/intake";
import { activeProvider, callLLM, worstCaseCostUsd } from "@/lib/server/llm";
import { allowRequest, readJson } from "@/lib/server/rateLimit";
import { getSupabase } from "@/lib/server/supabase";

/** Daily LLM budget. Defaults well under the brief's $5/day ceiling. */
function dailyCapUsd(): number {
  const cap = Number(process.env.LLM_DAILY_SPEND_CAP_USD ?? "2");
  return Number.isFinite(cap) && cap > 0 ? Math.min(cap, 5) : 2;
}

function fallback(error: string, status: number) {
  // "fallback: true" tells the UI to point the user to the manual form.
  return NextResponse.json({ error, fallback: true }, { status });
}

/** POST /api/intake — turn a plain-English description into workload lines. */
export async function POST(request: Request) {
  const supabase = getSupabase();
  const provider = activeProvider();
  if (!provider || !supabase) {
    return fallback(
      "The AI helper isn't available right now. Please use the form.",
      503,
    );
  }

  if (!(await allowRequest(supabase, "intake", request, 10, 3600))) {
    return fallback(
      "Too many AI requests from your network. Please use the form.",
      429,
    );
  }

  let description = "";
  try {
    const body = (await readJson(request, 6_000)) as { description?: unknown };
    description =
      typeof body.description === "string" ? body.description.trim() : "";
  } catch {
    return fallback("Invalid request.", 400);
  }
  if (description.length < 10 || description.length > MAX_DESCRIPTION_CHARS) {
    return fallback(
      `Please describe your usage in 10 to ${MAX_DESCRIPTION_CHARS} characters.`,
      400,
    );
  }

  // Reserve the worst-case cost BEFORE calling the LLM. If today's budget is
  // used up, or the budget check itself fails, refuse (fail closed).
  const { data: allowed, error: capError } = await supabase.rpc(
    "reserve_llm_spend",
    {
      p_amount: worstCaseCostUsd(provider),
      p_cap: dailyCapUsd(),
    },
  );
  if (capError || allowed !== true) {
    return fallback(
      "The AI helper has reached today's limit. Please use the form.",
      503,
    );
  }

  let raw: string;
  try {
    raw = await callLLM(provider, buildSystemPrompt(), description);
  } catch (error) {
    console.error("intake LLM call failed", (error as Error).message);
    return fallback("The AI helper didn't respond. Please use the form.", 502);
  }

  const outcome = parseIntakeOutput(raw);
  if (!outcome.ok) {
    return fallback(`${outcome.error} Please use the form.`, 422);
  }
  return NextResponse.json(outcome.result);
}

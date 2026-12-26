import { NextResponse } from "next/server";
import { newReportId } from "@/lib/reportId";
import { allowRequest, readJson } from "@/lib/server/rateLimit";
import { getSupabase } from "@/lib/server/supabase";
import { siteUrl } from "@/lib/site";
import { WorkloadSchema } from "@/lib/workload";

/** POST /api/reports — save a workload and return its public share URL. */
export async function POST(request: Request) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Saving reports isn't available right now." },
      { status: 503 },
    );
  }
  if (!(await allowRequest(supabase, "reports", request, 30, 3600))) {
    return NextResponse.json(
      { error: "Too many reports from your network. Try again in an hour." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await readJson(request, 50_000);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = WorkloadSchema.safeParse((body as { lines?: unknown })?.lines);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid workload." }, { status: 400 });
  }

  const id = newReportId();
  const { error } = await supabase
    .from("reports")
    .insert({ id, lines: parsed.data });
  if (error) {
    console.error("report insert failed", error.message);
    return NextResponse.json(
      { error: "Couldn't save the report. Please try again." },
      { status: 500 },
    );
  }
  return NextResponse.json({ id, url: `${siteUrl()}/r/${id}` });
}

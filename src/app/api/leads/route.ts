import { NextResponse } from "next/server";
import { buildReport } from "@/lib/engine";
import { LeadSchema } from "@/lib/leads";
import { sendReportEmail } from "@/lib/server/email";
import { allowRequest, readJson } from "@/lib/server/rateLimit";
import { getReportLines } from "@/lib/server/reports";
import { getSupabase } from "@/lib/server/supabase";
import { siteUrl } from "@/lib/site";

/** POST /api/leads — store a lead for a saved report and email them the link. */
export async function POST(request: Request) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Saving isn't available right now." },
      { status: 503 },
    );
  }
  if (!(await allowRequest(supabase, "leads", request, 5, 3600))) {
    return NextResponse.json(
      { error: "Too many sign-ups from your network. Try again in an hour." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await readJson(request, 5_000);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = LeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  const lead = parsed.data;

  const lines = await getReportLines(lead.reportId);
  if (!lines) {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }

  const { error } = await supabase.from("leads").insert({
    report_id: lead.reportId,
    email: lead.email,
    company: lead.company || null,
    role: lead.role || null,
    spend_band: lead.spendBand ?? null,
    kind: lead.kind,
  });
  if (error) {
    console.error("lead insert failed", error.message);
    return NextResponse.json(
      { error: "Couldn't save your details. Please try again." },
      { status: 500 },
    );
  }

  const emailSent = await sendReportEmail({
    to: lead.email,
    reportUrl: `${siteUrl()}/r/${lead.reportId}`,
    annualSavings: buildReport(lines).annualSavings,
    wantsCall: lead.kind === "call",
  });
  return NextResponse.json({ ok: true, emailSent });
}

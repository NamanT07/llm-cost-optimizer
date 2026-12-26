import { formatUSD } from "@/lib/workload";

/**
 * Send the "here's your report" email through Resend's HTTP API.
 * Returns false instead of throwing, so a failed email never loses the lead.
 */
export async function sendReportEmail(options: {
  to: string;
  reportUrl: string;
  annualSavings: number;
  wantsCall: boolean;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const savings = formatUSD(options.annualSavings);
  const callLine = options.wantsCall
    ? "<p>Someone from Meterline will reach out to book a short call about capturing these savings.</p>"
    : "";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? "TokenTrim <onboarding@resend.dev>",
      to: [options.to],
      subject: `Your TokenTrim report: up to ${savings}/year in LLM savings`,
      html: `<p>Hi,</p>
<p>Here's your LLM cost report. You could save up to <strong>${savings} a year</strong>.</p>
<p><a href="${options.reportUrl}">View your report</a></p>
${callLine}
<p>— TokenTrim</p>`,
    }),
  }).catch(() => null);

  return response?.ok ?? false;
}

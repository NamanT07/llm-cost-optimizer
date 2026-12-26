import { ImageResponse } from "next/og";
import { buildReport } from "@/lib/engine";
import { getReportLines } from "@/lib/server/reports";
import { formatUSD } from "@/lib/workload";

export const alt = "TokenTrim LLM savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Link-preview image showing the report's savings (used for OG and X/Twitter). */
export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lines = await getReportLines(id);
  const report = lines ? buildReport(lines) : null;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background: "#064e3b",
        color: "white",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ fontSize: 32, opacity: 0.85 }}>
        TokenTrim · LLM cost report
      </div>
      {report ? (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, marginTop: 24 }}>
            {`${formatUSD(report.annualSavings)}/year`}
          </div>
          <div style={{ fontSize: 40, marginTop: 8 }}>
            potential savings on LLM APIs
          </div>
          <div style={{ fontSize: 32, marginTop: 40, opacity: 0.85 }}>
            {`${formatUSD(report.currentMonthly)}/mo → ${formatUSD(report.optimisedMonthly)}/mo · check your own stack free`}
          </div>
        </div>
      ) : (
        <div style={{ fontSize: 72, fontWeight: 700, marginTop: 24 }}>
          How much are you overpaying for LLM APIs?
        </div>
      )}
    </div>,
    size,
  );
}

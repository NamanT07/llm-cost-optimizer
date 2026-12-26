import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "TokenTrim — find out how much you're overpaying for LLM APIs",
  description:
    "Free tool: compare 19 models across 6 providers and see the savings from cheaper models, prompt caching, batch pricing and routing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50">{children}</body>
    </html>
  );
}

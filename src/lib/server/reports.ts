import { isValidReportId } from "@/lib/reportId";
import type { WorkloadLine } from "@/lib/types";
import { WorkloadSchema } from "@/lib/workload";
import { getSupabase } from "./supabase";

/** Load a saved report's workload lines, or null if missing/invalid. */
export async function getReportLines(
  id: string,
): Promise<WorkloadLine[] | null> {
  if (!isValidReportId(id)) return null;
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("reports")
    .select("lines")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const parsed = WorkloadSchema.safeParse(data.lines);
  return parsed.success ? parsed.data : null;
}

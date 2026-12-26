import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

/** The visitor's IP, hashed so we never store the raw address. */
export function visitorKey(request: Request): string {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  return createHash("sha256")
    .update(`${process.env.RATE_LIMIT_SALT ?? "tokentrim"}:${ip}`)
    .digest("hex")
    .slice(0, 32);
}

/**
 * Count one request for this visitor and say whether it's allowed.
 * If the rate-limit check itself fails, we allow the request (fail open) for
 * reports and leads; the LLM endpoint has its own spend cap that fails closed.
 */
export async function allowRequest(
  supabase: SupabaseClient,
  bucket: string,
  request: Request,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const { data, error } = await supabase.rpc("hit_rate_limit", {
    p_key: `${bucket}:${visitorKey(request)}`,
    p_window_seconds: windowSeconds,
    p_limit: limit,
  });
  if (error) {
    console.error("rate limit check failed", error.message);
    return true;
  }
  return data === true;
}

/** Read a JSON body, refusing anything larger than maxChars. */
export async function readJson(
  request: Request,
  maxChars: number,
): Promise<unknown> {
  const text = await request.text();
  if (text.length > maxChars) throw new Error("too_large");
  return JSON.parse(text);
}

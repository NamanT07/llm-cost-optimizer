import { getModel } from "@/data/models";

/**
 * The LLM behind the plain-English intake. Two providers are supported, both
 * from our own price table; whichever key is configured is used:
 *   - Gemini 3.5 Flash-Lite (GEMINI_API_KEY) — preferred
 *   - gpt-oss-20b on Groq (GROQ_API_KEY)
 */
type Provider = "gemini" | "groq";

const PROVIDERS = {
  gemini: {
    modelId: "google:gemini-3.5-flash-lite",
    apiModel: "gemini-3.5-flash-lite",
  },
  groq: { modelId: "groq:gpt-oss-20b", apiModel: "openai/gpt-oss-20b" },
} as const;

/** Hard upper bounds per request, used to reserve spend BEFORE calling the API. */
export const MAX_PROMPT_TOKENS = 2_500; // system prompt (~1,000) + 2,000-char description (~600) + margin
export const MAX_OUTPUT_TOKENS = 2_000; // includes any thinking/reasoning tokens

export function activeProvider(): Provider | null {
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.GROQ_API_KEY) return "groq";
  return null;
}

/** Name of the model in our catalogue, for docs and logs. */
export function intakeModelId(provider: Provider): string {
  return PROVIDERS[provider].modelId;
}

/** Worst-case cost of one intake call, from PRICING_SOURCES.md prices. */
export function worstCaseCostUsd(provider: Provider): number {
  const model = getModel(PROVIDERS[provider].modelId);
  return (
    (MAX_PROMPT_TOKENS * model.inputPerMTok +
      MAX_OUTPUT_TOKENS * model.outputPerMTok) /
    1_000_000
  );
}

/** Send the prompt and return the model's raw text reply. */
export async function callLLM(
  provider: Provider,
  system: string,
  user: string,
): Promise<string> {
  return provider === "gemini"
    ? callGemini(system, user)
    : callGroq(system, user);
}

/** Gemini's native generateContent API (key in the x-goog-api-key header). */
async function callGemini(system: string, user: string): Promise<string> {
  const base =
    process.env.LLM_BASE_URL ?? "https://generativelanguage.googleapis.com";
  const response = await fetch(
    `${base}/v1beta/models/${PROVIDERS.gemini.apiModel}:generateContent`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
          maxOutputTokens: MAX_OUTPUT_TOKENS,
        },
      }),
      signal: AbortSignal.timeout(20_000),
    },
  );
  if (!response.ok) throw new Error(`Gemini returned ${response.status}`);
  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("");
  if (!text) throw new Error("Gemini returned no content");
  return text;
}

/** Groq's OpenAI-compatible chat API. */
async function callGroq(system: string, user: string): Promise<string> {
  const base = process.env.LLM_BASE_URL ?? "https://api.groq.com/openai";
  const response = await fetch(`${base}/v1/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: PROVIDERS.groq.apiModel,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" },
      temperature: 0,
      reasoning_effort: "low",
      max_completion_tokens: MAX_OUTPUT_TOKENS,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Groq returned ${response.status}`);
  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Groq returned no content");
  return content;
}

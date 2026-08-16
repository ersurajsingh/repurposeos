import OpenAI from "openai";
import { z } from "zod";

let _client: OpenAI | null = null;

export function getLLMClient(): OpenAI {
  if (!_client) {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENROUTER_API_KEY environment variable is not set. Please add it to your .env.local file and restart the server."
      );
    }
    _client = new OpenAI({
      apiKey,
      baseURL: "https://openrouter.ai/api/v1",
    });
  }
  return _client;
}

export function getModel(): string {
  return process.env.OPENROUTER_MODEL || "qwen/qwen3-8b";
}

/**
 * Call the LLM and parse the JSON response against a Zod schema.
 * Retries once on malformed response.
 */
export async function callLLMWithSchema<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodSchema<T>,
  attempt = 0
): Promise<T> {
  const client = getLLMClient();
  const model = getModel();

  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 4096,
  });

  const raw = response.choices[0]?.message?.content ?? "{}";
  // Log raw response in dev for diagnosability
  if (process.env.NODE_ENV !== "production") {
    const preview = raw.length > 300 ? raw.slice(0, 300) + "…" : raw;
    console.log(`[LLM] attempt=${attempt} raw preview: ${preview}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    if (attempt === 0) {
      console.warn("LLM returned non-JSON, retrying...");
      return callLLMWithSchema(systemPrompt, userPrompt, schema, 1);
    }
    throw new Error(`LLM returned invalid JSON after retry: ${raw}`);
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    if (attempt === 0) {
      console.warn(
        "[LLM] Schema validation failed, retrying. Errors:",
        JSON.stringify(result.error.flatten())
      );
      return callLLMWithSchema(systemPrompt, userPrompt, schema, 1);
    }
    throw new Error(
      `LLM response failed schema validation after retry: ${JSON.stringify(result.error.flatten())}`
    );
  }

  return result.data;
}

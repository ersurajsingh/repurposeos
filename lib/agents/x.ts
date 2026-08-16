import { callLLMWithSchema } from "@/lib/llm/client";
import {
  XThreadSchema,
  type ContentAnalysis,
  type CampaignStrategy,
  type XThread,
} from "@/lib/schemas/campaign";

const SYSTEM_PROMPT = `You are an expert X (Twitter) thread writer. You create engaging, concise threads that perform well on X.

Rules:
- Each tweet must be under 280 characters
- Each tweet should be independently readable
- Natural progression through the thread
- Avoid unnecessary hashtags (max 1-2 in the whole thread)
- Strong opening tweet that makes people want to read more
- Final tweet has a clear CTA
- Always respond with valid JSON matching the schema exactly.`;

export async function runXAgent(
  sourceContent: string,
  analysis: ContentAnalysis,
  strategy: CampaignStrategy,
  objective: string,
  targetAudience: string,
  brandVoice: string
): Promise<XThread> {
  const userPrompt = `Write an X (Twitter) thread for the following content.

Campaign Objective: ${objective}
Target Audience: ${targetAudience}
Brand Voice: ${brandVoice}
Best Hook: ${analysis.possibleHooks[1] ?? analysis.possibleHooks[0]}

KEY INSIGHTS:
${analysis.keyInsights.join("\n")}

SOURCE SUMMARY:
${analysis.summary}

Return a JSON object with:
{
  "openingTweet": "The first tweet (max 280 chars) — hook that makes people read on",
  "thread": [
    { "text": "Tweet 2 content (max 280 chars)" },
    { "text": "Tweet 3 content (max 280 chars)" },
    { "text": "Tweet 4 content (max 280 chars)" },
    { "text": "Tweet 5 content (max 280 chars)" },
    { "text": "Tweet 6 content (max 280 chars)" }
  ],
  "closingCta": "Final tweet with CTA (max 280 chars)"
}

Make it 5-7 thread tweets. Each tweet MUST be under 280 characters.`;

  return callLLMWithSchema(SYSTEM_PROMPT, userPrompt, XThreadSchema);
}

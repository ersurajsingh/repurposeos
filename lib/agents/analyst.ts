import { callLLMWithSchema } from "@/lib/llm/client";
import { ContentAnalysisSchema, type ContentAnalysis } from "@/lib/schemas/campaign";

const SYSTEM_PROMPT = `You are a Content Analyst expert. Your job is to deeply analyze an article or piece of content and extract structured insights for a social media campaign.

Always respond with valid JSON matching the schema exactly.`;

export async function runAnalyst(
  content: string,
  objective: string,
  targetAudience: string
): Promise<ContentAnalysis> {
  const userPrompt = `Analyze the following content for a social media campaign.

Campaign Objective: ${objective}
Target Audience: ${targetAudience}

CONTENT:
${content.substring(0, 8000)}

Return a JSON object with:
{
  "summary": "2-3 sentence summary of the content",
  "keyInsights": ["insight 1", "insight 2", ... (5-10 insights)],
  "keyClaims": ["claim 1", "claim 2", ...],
  "audienceValue": "What value this content provides to the target audience",
  "entities": ["entity/topic 1", "entity/topic 2", ...],
  "possibleHooks": ["hook 1", "hook 2", ... (3-5 attention-grabbing hooks)],
  "contentAngles": ["angle 1", "angle 2", ... (3-5 unique content angles)]
}`;

  return callLLMWithSchema(SYSTEM_PROMPT, userPrompt, ContentAnalysisSchema);
}

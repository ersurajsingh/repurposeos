import { callLLMWithSchema } from "@/lib/llm/client";
import {
  LinkedInContentSchema,
  type ContentAnalysis,
  type CampaignStrategy,
  type LinkedInContent,
} from "@/lib/schemas/campaign";

const SYSTEM_PROMPT = `You are an expert LinkedIn content writer. You create professional, engaging LinkedIn posts that drive real engagement without resorting to generic AI language or fake statistics.

Rules:
- Write in a professional but human tone
- Use readable spacing (short paragraphs, line breaks)
- No generic AI phrases like "In today's fast-paced world" or "Game-changer"
- No fabricated statistics
- Preserve the source's meaning and claims
- Strong hook in the first line
- Always respond with valid JSON matching the schema exactly.`;

export async function runLinkedInAgent(
  sourceContent: string,
  analysis: ContentAnalysis,
  strategy: CampaignStrategy,
  objective: string,
  targetAudience: string,
  brandVoice: string
): Promise<LinkedInContent> {
  const userPrompt = `Write a LinkedIn post for the following content.

Campaign Objective: ${objective}
Target Audience: ${targetAudience}
Brand Voice: ${brandVoice}
Recommended Content Angle: ${strategy.recommendedAngles[0] ?? analysis.contentAngles[0]}
Best Hook: ${analysis.possibleHooks[0]}

KEY INSIGHTS TO USE:
${analysis.keyInsights.slice(0, 5).join("\n")}

SOURCE SUMMARY:
${analysis.summary}

Return a JSON object with:
{
  "hook": "The opening line that grabs attention (1-2 sentences max)",
  "body": "The main post body with proper LinkedIn formatting (use newlines for readability, 150-300 words)",
  "cta": "A clear call-to-action (1 sentence)",
  "hashtags": ["hashtag1", "hashtag2", "hashtag3", "hashtag4", "hashtag5"]
}

Important: hashtags should NOT include the # symbol in the JSON value — just the word.`;

  return callLLMWithSchema(SYSTEM_PROMPT, userPrompt, LinkedInContentSchema);
}

import { callLLMWithSchema } from "@/lib/llm/client";
import {
  CampaignStrategySchema,
  type ContentAnalysis,
  type CampaignStrategy,
} from "@/lib/schemas/campaign";

const SYSTEM_PROMPT = `You are a Campaign Strategist expert. You analyze content insights and create platform-specific social media strategies.

Always respond with valid JSON matching the schema exactly.`;

export async function runStrategist(
  analysis: ContentAnalysis,
  objective: string,
  targetAudience: string,
  brandVoice: string
): Promise<CampaignStrategy> {
  const userPrompt = `Create a social media campaign strategy based on the following content analysis.

Campaign Objective: ${objective}
Target Audience: ${targetAudience}
Brand Voice: ${brandVoice}

CONTENT ANALYSIS:
Summary: ${analysis.summary}
Key Insights: ${analysis.keyInsights.join("; ")}
Possible Hooks: ${analysis.possibleHooks.join("; ")}
Content Angles: ${analysis.contentAngles.join("; ")}

Evaluate all 4 platforms (linkedin, x, email, instagram) and assign opportunity scores based on:
- How well the content suits that platform's format and audience
- The campaign objective fit
- The target audience presence on that platform
- The brand voice compatibility

Return a JSON object with:
{
  "recommendedAngles": ["angle 1", "angle 2", "angle 3"],
  "overallStrategy": "2-3 sentence description of the campaign strategy",
  "platformScores": [
    {
      "platform": "linkedin",
      "score": 85,
      "reason": "Specific reason why this score"
    },
    {
      "platform": "x",
      "score": 78,
      "reason": "Specific reason why this score"
    },
    {
      "platform": "email",
      "score": 72,
      "reason": "Specific reason why this score"
    },
    {
      "platform": "instagram",
      "score": 65,
      "reason": "Specific reason why this score"
    }
  ],
  "primaryPlatforms": ["linkedin", "x"]
}`;

  return callLLMWithSchema(SYSTEM_PROMPT, userPrompt, CampaignStrategySchema);
}

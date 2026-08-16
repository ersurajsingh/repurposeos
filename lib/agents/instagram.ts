import { callLLMWithSchema } from "@/lib/llm/client";
import {
  InstagramContentSchema,
  type ContentAnalysis,
  type CampaignStrategy,
  type InstagramContent,
} from "@/lib/schemas/campaign";

const SYSTEM_PROMPT = `You are an expert Instagram content strategist. You create carousel post concepts and copy that educate and engage.

Rules:
- Each slide must be an object with exactly three keys: slideNumber (integer), heading (string), body (string)
- Do NOT return slides as plain strings — always use the object format shown below
- First slide is the hook/cover — must stop the scroll
- Last slide has the CTA and encourages saves/shares
- Captions should be engaging with a personal opener
- Hashtags should be a mix of niche and broad
- Always respond with valid JSON matching the schema exactly.`;

export async function runInstagramAgent(
  sourceContent: string,
  analysis: ContentAnalysis,
  strategy: CampaignStrategy,
  objective: string,
  targetAudience: string,
  brandVoice: string
): Promise<InstagramContent> {
  const userPrompt = `Create an Instagram carousel post for the following content.

Campaign Objective: ${objective}
Target Audience: ${targetAudience}
Brand Voice: ${brandVoice}
Best Hook: ${analysis.possibleHooks[2] ?? analysis.possibleHooks[0]}

KEY INSIGHTS:
${analysis.keyInsights.join("\n")}

SOURCE SUMMARY:
${analysis.summary}

Return ONLY a JSON object in this EXACT format — every slide must be an object with slideNumber, heading, and body:

{
  "concept": "1-2 sentence description of the carousel concept/theme",
  "slides": [
    { "slideNumber": 1, "heading": "Cover slide heading here", "body": "Subtext for cover slide here" },
    { "slideNumber": 2, "heading": "Second slide heading here", "body": "Second slide content here" },
    { "slideNumber": 3, "heading": "Third slide heading here", "body": "Third slide content here" },
    { "slideNumber": 4, "heading": "Fourth slide heading here", "body": "Fourth slide content here" },
    { "slideNumber": 5, "heading": "Fifth slide heading here", "body": "Fifth slide content here" },
    { "slideNumber": 6, "heading": "CTA slide heading here", "body": "Follow for more / save this post" }
  ],
  "caption": "Instagram caption (150-200 words) with engaging opener",
  "hashtags": ["hashtag1", "hashtag2", "hashtag3", "hashtag4", "hashtag5", "hashtag6", "hashtag7", "hashtag8"]
}

IMPORTANT: Each item in "slides" MUST be an object with keys "slideNumber", "heading", and "body". Never use plain strings in the slides array.`;

  return callLLMWithSchema(SYSTEM_PROMPT, userPrompt, InstagramContentSchema);
}

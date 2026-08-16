import { callLLMWithSchema } from "@/lib/llm/client";
import {
  EmailContentSchema,
  type ContentAnalysis,
  type CampaignStrategy,
  type EmailContent,
} from "@/lib/schemas/campaign";

const SYSTEM_PROMPT = `You are an expert email newsletter writer. You craft emails that get opened, read, and clicked.

Rules:
- Subject line should be compelling and under 60 characters
- Preview text should complement (not repeat) the subject line
- Body should be scannable — use short paragraphs
- Match the requested brand voice
- No spam trigger words
- Always respond with valid JSON matching the schema exactly.`;

export async function runEmailAgent(
  sourceContent: string,
  analysis: ContentAnalysis,
  strategy: CampaignStrategy,
  objective: string,
  targetAudience: string,
  brandVoice: string
): Promise<EmailContent> {
  const userPrompt = `Write an email newsletter for the following content.

Campaign Objective: ${objective}
Target Audience: ${targetAudience}
Brand Voice: ${brandVoice}

KEY INSIGHTS:
${analysis.keyInsights.join("\n")}

AUDIENCE VALUE:
${analysis.audienceValue}

SOURCE SUMMARY:
${analysis.summary}

Return a JSON object with:
{
  "subjectLine": "Compelling subject line (under 60 chars)",
  "previewText": "Preview text that complements the subject (under 100 chars)",
  "body": "Full email body with proper formatting — greeting, sections, clear paragraphs (200-400 words)",
  "cta": "Clear call-to-action text and/or link description"
}`;

  return callLLMWithSchema(SYSTEM_PROMPT, userPrompt, EmailContentSchema);
}

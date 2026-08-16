import { callLLMWithSchema } from "@/lib/llm/client";
import {
  CriticOutputSchema,
  type LinkedInContent,
  type XThread,
  type EmailContent,
  type InstagramContent,
  type ContentAnalysis,
  type CriticOutput,
} from "@/lib/schemas/campaign";

const SYSTEM_PROMPT = `You are a ruthless but fair content quality critic. You evaluate social media content objectively and provide actionable feedback.

Score each dimension from 0-100:
- Platform Fit: Does the content match the platform's norms and best practices?
- Clarity: Is the message clear and easy to understand?
- Hook Strength: Does it grab attention immediately?
- Brand Voice: Does it consistently match the requested brand voice?
- Source Consistency: Is the content accurate to the source material?
- Formatting: Is it formatted correctly for the platform?
- CTA: Is the call-to-action clear and compelling?
- Overall Quality: Holistic score

Always respond with valid JSON matching the schema exactly.`;

export async function runCritic(
  analysis: ContentAnalysis,
  brandVoice: string,
  linkedin: LinkedInContent,
  x: XThread,
  email: EmailContent,
  instagram: InstagramContent
): Promise<CriticOutput> {
  const userPrompt = `Evaluate the following social media campaign content. Be honest and specific.

Expected Brand Voice: ${brandVoice}
Source Summary: ${analysis.summary}

LINKEDIN POST:
Hook: ${linkedin.hook}
Body: ${linkedin.body}
CTA: ${linkedin.cta}
Hashtags: ${linkedin.hashtags.join(", ")}

X THREAD:
Opening: ${x.openingTweet}
Thread: ${x.thread.map((t, i) => `${i + 2}. ${t.text}`).join("\n")}
CTA: ${x.closingCta}

EMAIL:
Subject: ${email.subjectLine}
Preview: ${email.previewText}
Body (excerpt): ${email.body.substring(0, 300)}...
CTA: ${email.cta}

INSTAGRAM:
Concept: ${instagram.concept}
Slides: ${instagram.slides.map((s) => `Slide ${s.slideNumber}: ${s.heading} — ${s.body}`).join("\n")}
Caption (excerpt): ${instagram.caption.substring(0, 200)}...

Return a JSON object:
{
  "overallScore": 85,
  "summary": "Overall assessment in 1-2 sentences",
  "platformCritiques": [
    {
      "platform": "linkedin",
      "platformFit": 90,
      "clarity": 85,
      "hookStrength": 88,
      "brandVoice": 82,
      "sourceConsistency": 95,
      "formatting": 90,
      "cta": 78,
      "overallQuality": 87,
      "issues": ["issue 1", "issue 2"],
      "recommendations": ["recommendation 1", "recommendation 2"]
    },
    {
      "platform": "x",
      "platformFit": 88,
      "clarity": 90,
      "hookStrength": 85,
      "brandVoice": 80,
      "sourceConsistency": 92,
      "formatting": 88,
      "cta": 75,
      "overallQuality": 85,
      "issues": ["issue 1"],
      "recommendations": ["recommendation 1"]
    },
    {
      "platform": "email",
      "platformFit": 82,
      "clarity": 88,
      "hookStrength": 80,
      "brandVoice": 85,
      "sourceConsistency": 90,
      "formatting": 85,
      "cta": 82,
      "overallQuality": 84,
      "issues": ["issue 1"],
      "recommendations": ["recommendation 1"]
    },
    {
      "platform": "instagram",
      "platformFit": 78,
      "clarity": 82,
      "hookStrength": 80,
      "brandVoice": 78,
      "sourceConsistency": 88,
      "formatting": 80,
      "cta": 75,
      "overallQuality": 80,
      "issues": ["issue 1"],
      "recommendations": ["recommendation 1"]
    }
  ]
}`;

  return callLLMWithSchema(SYSTEM_PROMPT, userPrompt, CriticOutputSchema);
}

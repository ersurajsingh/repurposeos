import { callLLMWithSchema } from "@/lib/llm/client";
import {
  LinkedInContentSchema,
  XThreadSchema,
  EmailContentSchema,
  InstagramContentSchema,
  type LinkedInContent,
  type XThread,
  type EmailContent,
  type InstagramContent,
  type CriticOutput,
  type OptimizerOutput,
  type ContentAnalysis,
} from "@/lib/schemas/campaign";

const SYSTEM_PROMPT = `You are a content optimizer. You receive a single piece of social media content with critic feedback and return an improved version.

Rules:
- Only meaningfully change content when the critic identified a real issue
- If the content scores above 85 overall, return it mostly unchanged
- Keep the brand voice consistent
- Always respond with valid JSON matching the schema exactly.`;

/** Improve a single LinkedIn post */
async function optimiseLinkedIn(
  content: LinkedInContent,
  issues: string,
  recommendations: string,
  brandVoice: string
): Promise<LinkedInContent> {
  const prompt = `Improve this LinkedIn post based on the critic feedback below.
Brand Voice: ${brandVoice}
Issues: ${issues}
Recommendations: ${recommendations}

CURRENT POST:
Hook: ${content.hook}
Body: ${content.body}
CTA: ${content.cta}
Hashtags: ${content.hashtags.join(", ")}

Return JSON:
{ "hook": "...", "body": "...", "cta": "...", "hashtags": ["tag1","tag2","tag3"] }`;
  return callLLMWithSchema(SYSTEM_PROMPT, prompt, LinkedInContentSchema);
}

/** Improve a single X thread */
async function optimiseX(
  content: XThread,
  issues: string,
  recommendations: string,
  brandVoice: string
): Promise<XThread> {
  const threadText = content.thread.map((t, i) => `${i + 2}. ${t.text}`).join("\n");
  const prompt = `Improve this X (Twitter) thread based on the critic feedback below.
Brand Voice: ${brandVoice}
Issues: ${issues}
Recommendations: ${recommendations}

CURRENT THREAD:
Opening: ${content.openingTweet}
${threadText}
CTA: ${content.closingCta}

Return JSON:
{ "openingTweet": "...", "thread": [{"text": "tweet 2"}, {"text": "tweet 3"}, {"text": "tweet 4"}, {"text": "tweet 5"}, {"text": "tweet 6"}], "closingCta": "..." }`;
  return callLLMWithSchema(SYSTEM_PROMPT, prompt, XThreadSchema);
}

/** Improve a single email */
async function optimiseEmail(
  content: EmailContent,
  issues: string,
  recommendations: string,
  brandVoice: string
): Promise<EmailContent> {
  const prompt = `Improve this email newsletter based on the critic feedback below.
Brand Voice: ${brandVoice}
Issues: ${issues}
Recommendations: ${recommendations}

CURRENT EMAIL:
Subject: ${content.subjectLine}
Preview: ${content.previewText}
Body: ${content.body}
CTA: ${content.cta}

Return JSON:
{ "subjectLine": "...", "previewText": "...", "body": "...", "cta": "..." }`;
  return callLLMWithSchema(SYSTEM_PROMPT, prompt, EmailContentSchema);
}

/** Improve a single Instagram carousel */
async function optimiseInstagram(
  content: InstagramContent,
  issues: string,
  recommendations: string,
  brandVoice: string
): Promise<InstagramContent> {
  const slidesText = content.slides
    .map((s) => `Slide ${s.slideNumber}: ${s.heading} — ${s.body}`)
    .join("\n");
  const prompt = `Improve this Instagram carousel based on the critic feedback below.
Brand Voice: ${brandVoice}
Issues: ${issues}
Recommendations: ${recommendations}

CURRENT CAROUSEL:
Concept: ${content.concept}
${slidesText}
Caption: ${content.caption}
Hashtags: ${content.hashtags.join(", ")}

Return JSON where every slide is an object with slideNumber, heading, and body:
{
  "concept": "...",
  "slides": [
    { "slideNumber": 1, "heading": "Cover heading", "body": "Cover subtext" },
    { "slideNumber": 2, "heading": "Slide heading", "body": "Slide body" },
    { "slideNumber": 3, "heading": "Slide heading", "body": "Slide body" },
    { "slideNumber": 4, "heading": "Slide heading", "body": "Slide body" },
    { "slideNumber": 5, "heading": "Slide heading", "body": "Slide body" },
    { "slideNumber": 6, "heading": "CTA heading", "body": "Save this / follow for more" }
  ],
  "caption": "...",
  "hashtags": ["tag1","tag2","tag3","tag4","tag5","tag6","tag7","tag8"]
}
IMPORTANT: Each slide MUST be an object with keys slideNumber, heading, and body. Never use plain strings in the slides array.`;
  return callLLMWithSchema(SYSTEM_PROMPT, prompt, InstagramContentSchema);
}

const NEEDS_WORK_THRESHOLD = 75;

export async function runOptimizer(
  analysis: ContentAnalysis,
  brandVoice: string,
  linkedin: LinkedInContent,
  x: XThread,
  email: EmailContent,
  instagram: InstagramContent,
  criticOutput: CriticOutput
): Promise<OptimizerOutput> {
  const liCritique = criticOutput.platformCritiques.find((c) => c.platform === "linkedin");
  const xCritique = criticOutput.platformCritiques.find((c) => c.platform === "x");
  const emCritique = criticOutput.platformCritiques.find((c) => c.platform === "email");
  const igCritique = criticOutput.platformCritiques.find((c) => c.platform === "instagram");

  const improvements: string[] = [];

  // Run only agents that need work — in parallel
  const tasks = await Promise.all([
    // LinkedIn
    (async () => {
      const score = liCritique?.overallQuality ?? 100;
      if (score < NEEDS_WORK_THRESHOLD && liCritique) {
        const result = await optimiseLinkedIn(
          linkedin,
          liCritique.issues.join("; ") || "none",
          liCritique.recommendations.join("; ") || "none",
          brandVoice
        );
        improvements.push(`LinkedIn: applied ${liCritique.recommendations[0] ?? "improvements"}`);
        return result;
      }
      return linkedin;
    })(),

    // X Thread
    (async () => {
      const score = xCritique?.overallQuality ?? 100;
      if (score < NEEDS_WORK_THRESHOLD && xCritique) {
        const result = await optimiseX(
          x,
          xCritique.issues.join("; ") || "none",
          xCritique.recommendations.join("; ") || "none",
          brandVoice
        );
        improvements.push(`X thread: applied ${xCritique.recommendations[0] ?? "improvements"}`);
        return result;
      }
      return x;
    })(),

    // Email
    (async () => {
      const score = emCritique?.overallQuality ?? 100;
      if (score < NEEDS_WORK_THRESHOLD && emCritique) {
        const result = await optimiseEmail(
          email,
          emCritique.issues.join("; ") || "none",
          emCritique.recommendations.join("; ") || "none",
          brandVoice
        );
        improvements.push(`Email: applied ${emCritique.recommendations[0] ?? "improvements"}`);
        return result;
      }
      return email;
    })(),

    // Instagram
    (async () => {
      const score = igCritique?.overallQuality ?? 100;
      if (score < NEEDS_WORK_THRESHOLD && igCritique) {
        const result = await optimiseInstagram(
          instagram,
          igCritique.issues.join("; ") || "none",
          igCritique.recommendations.join("; ") || "none",
          brandVoice
        );
        improvements.push(`Instagram: applied ${igCritique.recommendations[0] ?? "improvements"}`);
        return result;
      }
      return instagram;
    })(),
  ]);

  const [optimisedLinkedIn, optimisedX, optimisedEmail, optimisedInstagram] = tasks;

  return {
    linkedin: optimisedLinkedIn,
    x: optimisedX,
    email: optimisedEmail,
    instagram: optimisedInstagram,
    improvementsCount: improvements.length,
    improvementsSummary: improvements.length > 0 ? improvements : ["All platforms scored above threshold — no changes needed"],
  };
}

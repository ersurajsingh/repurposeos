import { z } from "zod";

// ── Input ──────────────────────────────────────────────────────────────────────

export const CampaignObjectiveSchema = z.enum([
  "awareness",
  "engagement",
  "education",
  "lead_generation",
  "product_launch",
]);

export const BrandVoiceSchema = z.enum([
  "professional",
  "technical",
  "conversational",
  "authoritative",
  "casual",
]);

export const CampaignInputSchema = z.object({
  content: z.string().min(1, "Content is required"),
  sourceUrl: z.string().optional(),
  objective: CampaignObjectiveSchema,
  targetAudience: z.string().min(1, "Target audience is required"),
  brandVoice: BrandVoiceSchema,
});

export type CampaignInput = z.infer<typeof CampaignInputSchema>;

// ── Content Analysis ───────────────────────────────────────────────────────────

export const ContentAnalysisSchema = z.object({
  summary: z.string(),
  keyInsights: z.array(z.string()).min(5).max(10),
  keyClaims: z.array(z.string()),
  audienceValue: z.string(),
  entities: z.array(z.string()),
  possibleHooks: z.array(z.string()),
  contentAngles: z.array(z.string()),
});

export type ContentAnalysis = z.infer<typeof ContentAnalysisSchema>;

// ── Campaign Strategy ──────────────────────────────────────────────────────────

export const PlatformScoreSchema = z.object({
  platform: z.enum(["linkedin", "x", "email", "instagram"]),
  score: z.coerce.number().min(0).max(100),
  reason: z.string(),
});

export const CampaignStrategySchema = z.object({
  recommendedAngles: z.array(z.string()),
  overallStrategy: z.string(),
  platformScores: z.array(PlatformScoreSchema),
  primaryPlatforms: z.array(z.string()),
});

export type CampaignStrategy = z.infer<typeof CampaignStrategySchema>;
export type PlatformScore = z.infer<typeof PlatformScoreSchema>;

// ── Platform Content ───────────────────────────────────────────────────────────

export const LinkedInContentSchema = z.object({
  hook: z.string(),
  body: z.string(),
  cta: z.string(),
  hashtags: z.array(z.string()).min(3).max(5),
});

// Lenient tweet schema — no character limit enforcement (model may exceed 280)
export const XTweetSchema = z.object({
  text: z.string(),
});

export const XThreadSchema = z.object({
  openingTweet: z.string(),
  thread: z.array(XTweetSchema).min(1),
  closingCta: z.string(),
});

export const EmailContentSchema = z.object({
  subjectLine: z.string(),
  previewText: z.string(),
  body: z.string(),
  cta: z.string(),
});

// ── Instagram slide — robust against multiple model output shapes ──────────────

export const InstagramSlideSchema = z.object({
  slideNumber: z.coerce.number(),
  heading: z.string(),
  body: z.string(),
});

/**
 * Normalise whatever the model returns for a single slide into
 * { slideNumber, heading, body }.
 *
 * Handles:
 *   - Correct object:  { slideNumber: 1, heading: "...", body: "..." }
 *   - Missing body:    { slideNumber: 1, heading: "..." }
 *   - Plain string:    "Slide 1: Heading — body text"
 *   - Wrapped object:  { slide: "Slide 1: ..." }  or  { title: "...", content: "..." }
 *   - Number key obj:  { "1": "heading text" }
 */
function normaliseSlide(raw: unknown, index: number): z.infer<typeof InstagramSlideSchema> {
  if (typeof raw === "string") {
    const match = raw.match(/^(?:slide\s*(\d+)[:\-–]?\s*)?(.+?)(?:\s*[—–\-]\s*(.+))?$/i);
    return {
      slideNumber: match?.[1] ? parseInt(match[1], 10) : index + 1,
      heading: match?.[2]?.trim() ?? raw.trim(),
      body: match?.[3]?.trim() ?? "",
    };
  }
  if (typeof raw === "object" && raw !== null) {
    const obj = raw as Record<string, unknown>;
    // Already correct shape
    if (typeof obj.heading === "string") {
      return {
        slideNumber: Number(obj.slideNumber ?? obj.slide_number ?? obj.number ?? index + 1),
        heading: obj.heading,
        body: typeof obj.body === "string" ? obj.body : typeof obj.content === "string" ? obj.content : typeof obj.text === "string" ? obj.text : "",
      };
    }
    // { title, content } shape
    if (typeof obj.title === "string") {
      return {
        slideNumber: Number(obj.slideNumber ?? obj.number ?? index + 1),
        heading: obj.title,
        body: typeof obj.content === "string" ? obj.content : typeof obj.body === "string" ? obj.body : "",
      };
    }
    // { slide: "text" } or { "1": "text" }
    const vals = Object.values(obj).filter((v) => typeof v === "string");
    if (vals.length > 0) {
      return {
        slideNumber: index + 1,
        heading: String(vals[0] ?? ""),
        body: String(vals[1] ?? ""),
      };
    }
  }
  return { slideNumber: index + 1, heading: String(raw ?? ""), body: "" };
}

const RawSlideSchema = z.unknown().transform((raw) =>
  normaliseSlide(raw, 0)
);

export const InstagramContentSchema = z.object({
  concept: z.string(),
  slides: z.array(RawSlideSchema).min(3).max(10),
  caption: z.string(),
  hashtags: z.array(z.string()).min(3).max(20),
});

export type LinkedInContent = z.infer<typeof LinkedInContentSchema>;
export type XThread = z.infer<typeof XThreadSchema>;
export type EmailContent = z.infer<typeof EmailContentSchema>;
export type InstagramContent = z.infer<typeof InstagramContentSchema>;

// ── Critic ────────────────────────────────────────────────────────────────────

export const PlatformCritiqueSchema = z.object({
  platform: z.enum(["linkedin", "x", "email", "instagram"]),
  platformFit: z.coerce.number().min(0).max(100),
  clarity: z.coerce.number().min(0).max(100),
  hookStrength: z.coerce.number().min(0).max(100),
  brandVoice: z.coerce.number().min(0).max(100),
  sourceConsistency: z.coerce.number().min(0).max(100),
  formatting: z.coerce.number().min(0).max(100),
  cta: z.coerce.number().min(0).max(100),
  overallQuality: z.coerce.number().min(0).max(100),
  issues: z.array(z.string()),
  recommendations: z.array(z.string()),
});

export const CriticOutputSchema = z.object({
  overallScore: z.coerce.number().min(0).max(100),
  platformCritiques: z.array(PlatformCritiqueSchema),
  summary: z.string(),
});

export type PlatformCritique = z.infer<typeof PlatformCritiqueSchema>;
export type CriticOutput = z.infer<typeof CriticOutputSchema>;

// ── Optimizer ─────────────────────────────────────────────────────────────────

export const OptimizerOutputSchema = z.object({
  linkedin: LinkedInContentSchema,
  x: XThreadSchema,
  email: EmailContentSchema,
  instagram: InstagramContentSchema,
  improvementsCount: z.coerce.number(),
  improvementsSummary: z.array(z.string()),
});

export type OptimizerOutput = z.infer<typeof OptimizerOutputSchema>;

// ── Shared Campaign State ──────────────────────────────────────────────────────

export const AgentStatusSchema = z.enum([
  "pending",
  "running",
  "complete",
  "error",
]);

export type AgentStatus = z.infer<typeof AgentStatusSchema>;

export interface AgentActivity {
  analyst: AgentStatus;
  strategist: AgentStatus;
  router: AgentStatus;
  linkedin: AgentStatus;
  x: AgentStatus;
  email: AgentStatus;
  instagram: AgentStatus;
  critic: AgentStatus;
  optimizer: AgentStatus;
}

export interface CampaignState {
  input: CampaignInput;
  sourceContent: string;
  sourceTitle?: string;
  analysis?: ContentAnalysis;
  strategy?: CampaignStrategy;
  rawLinkedIn?: LinkedInContent;
  rawX?: XThread;
  rawEmail?: EmailContent;
  rawInstagram?: InstagramContent;
  criticOutput?: CriticOutput;
  optimized?: OptimizerOutput;
  agentActivity: AgentActivity;
  errors: string[];
}

// ── Final Campaign Result ──────────────────────────────────────────────────────

export interface CampaignResult {
  input: CampaignInput;
  sourceTitle?: string;
  analysis: ContentAnalysis;
  strategy: CampaignStrategy;
  content: {
    linkedin: LinkedInContent;
    x: XThread;
    email: EmailContent;
    instagram: InstagramContent;
  };
  critic: CriticOutput;
  optimized: OptimizerOutput;
  agentActivity: AgentActivity;
  generatedAt: string;
}

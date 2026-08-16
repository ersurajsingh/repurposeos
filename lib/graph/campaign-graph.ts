import { runAnalyst } from "@/lib/agents/analyst";
import { runStrategist } from "@/lib/agents/strategist";
import { runLinkedInAgent } from "@/lib/agents/linkedin";
import { runXAgent } from "@/lib/agents/x";
import { runEmailAgent } from "@/lib/agents/email";
import { runInstagramAgent } from "@/lib/agents/instagram";
import { runCritic } from "@/lib/agents/critic";
import { runOptimizer } from "@/lib/agents/optimizer";
import { parseUrl, normalizePastedText } from "@/lib/content/parser";
import type {
  CampaignInput,
  CampaignResult,
  AgentActivity,
} from "@/lib/schemas/campaign";

export type ProgressCallback = (activity: AgentActivity) => void;

function makeActivity(overrides: Partial<AgentActivity> = {}): AgentActivity {
  return {
    analyst: "pending",
    strategist: "pending",
    router: "pending",
    linkedin: "pending",
    x: "pending",
    email: "pending",
    instagram: "pending",
    critic: "pending",
    optimizer: "pending",
    ...overrides,
  };
}

/**
 * Run the full RepurposeOS campaign generation graph.
 * Calls onProgress with live agent status updates.
 */
export async function runCampaignGraph(
  input: CampaignInput,
  onProgress?: ProgressCallback
): Promise<CampaignResult> {
  const activity: AgentActivity = makeActivity();
  const emit = (update: Partial<AgentActivity>) => {
    Object.assign(activity, update);
    onProgress?.({ ...activity });
  };

  // ── 1. Content ingestion ────────────────────────────────────────────────────
  let sourceContent: string;
  let sourceTitle: string | undefined;

  if (input.sourceUrl) {
    const parsed = await parseUrl(input.sourceUrl);
    sourceContent = parsed.content;
    sourceTitle = parsed.title;
  } else {
    const normalized = normalizePastedText(input.content);
    sourceContent = normalized.content;
    sourceTitle = "Pasted Content";
  }

  // ── 2. Content Analyst ──────────────────────────────────────────────────────
  emit({ analyst: "running" });
  const analysis = await runAnalyst(
    sourceContent,
    input.objective,
    input.targetAudience
  );
  emit({ analyst: "complete" });

  // ── 3. Campaign Strategist ──────────────────────────────────────────────────
  emit({ strategist: "running" });
  const strategy = await runStrategist(
    analysis,
    input.objective,
    input.targetAudience,
    input.brandVoice
  );
  emit({ strategist: "complete" });

  // ── 4. Router ───────────────────────────────────────────────────────────────
  emit({ router: "running" });
  // Router decides all 4 platforms run (as per product spec)
  emit({ router: "complete" });

  // ── 5. Platform Agents (concurrent) ─────────────────────────────────────────
  emit({
    linkedin: "running",
    x: "running",
    email: "running",
    instagram: "running",
  });

  const [rawLinkedIn, rawX, rawEmail, rawInstagram] = await Promise.all([
    runLinkedInAgent(
      sourceContent,
      analysis,
      strategy,
      input.objective,
      input.targetAudience,
      input.brandVoice
    ),
    runXAgent(
      sourceContent,
      analysis,
      strategy,
      input.objective,
      input.targetAudience,
      input.brandVoice
    ),
    runEmailAgent(
      sourceContent,
      analysis,
      strategy,
      input.objective,
      input.targetAudience,
      input.brandVoice
    ),
    runInstagramAgent(
      sourceContent,
      analysis,
      strategy,
      input.objective,
      input.targetAudience,
      input.brandVoice
    ),
  ]);

  emit({
    linkedin: "complete",
    x: "complete",
    email: "complete",
    instagram: "complete",
  });

  // ── 6. Critic ───────────────────────────────────────────────────────────────
  emit({ critic: "running" });
  const criticOutput = await runCritic(
    analysis,
    input.brandVoice,
    rawLinkedIn,
    rawX,
    rawEmail,
    rawInstagram
  );
  emit({ critic: "complete" });

  // ── 7. Optimizer ────────────────────────────────────────────────────────────
  emit({ optimizer: "running" });
  const optimized = await runOptimizer(
    analysis,
    input.brandVoice,
    rawLinkedIn,
    rawX,
    rawEmail,
    rawInstagram,
    criticOutput
  );
  emit({ optimizer: "complete" });

  // ── Result ──────────────────────────────────────────────────────────────────
  return {
    input,
    sourceTitle,
    analysis,
    strategy,
    content: {
      linkedin: rawLinkedIn,
      x: rawX,
      email: rawEmail,
      instagram: rawInstagram,
    },
    critic: criticOutput,
    optimized,
    agentActivity: { ...activity },
    generatedAt: new Date().toISOString(),
  };
}

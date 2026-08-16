import { NextRequest } from "next/server";
import { CampaignInputSchema } from "@/lib/schemas/campaign";
import { runCampaignGraph } from "@/lib/graph/campaign-graph";
import type { AgentActivity } from "@/lib/schemas/campaign";

export const maxDuration = 300; // 5 minutes

export async function POST(req: NextRequest) {
  // Validate API key presence early
  if (!process.env.OPENROUTER_API_KEY) {
    return Response.json(
      {
        error:
          "OPENROUTER_API_KEY is not configured. Please add it to your .env.local file and restart the server.",
      },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = CampaignInputSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Use Server-Sent Events to stream agent activity updates
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
        );
      };

      try {
        const result = await runCampaignGraph(
          parsed.data,
          (activity: AgentActivity) => {
            send({ type: "activity", activity });
          }
        );
        send({ type: "result", result });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "An unexpected error occurred";
        send({ type: "error", error: message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

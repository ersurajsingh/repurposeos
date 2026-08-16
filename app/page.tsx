"use client";

import { useState, useRef } from "react";
import { ContentInput } from "@/components/ContentInput";
import { AgentActivityPanel } from "@/components/AgentActivity";
import { PlatformScores } from "@/components/PlatformScores";
import { QualityScore } from "@/components/QualityScore";
import { PlatformTabs } from "@/components/PlatformTabs";
import { CampaignHeader } from "@/components/CampaignHeader";
import type { CampaignInput, AgentActivity, CampaignResult } from "@/lib/schemas/campaign";

type AppState = "idle" | "running" | "done" | "error";

const INITIAL_ACTIVITY: AgentActivity = {
  analyst: "pending",
  strategist: "pending",
  router: "pending",
  linkedin: "pending",
  x: "pending",
  email: "pending",
  instagram: "pending",
  critic: "pending",
  optimizer: "pending",
};

export default function Home() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [activity, setActivity] = useState<AgentActivity>(INITIAL_ACTIVITY);
  const [result, setResult] = useState<CampaignResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (input: CampaignInput) => {
    setAppState("running");
    setActivity(INITIAL_ACTIVITY);
    setResult(null);
    setError(null);

    try {
      const res = await fetch("/api/campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? `Server error ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (!json) continue;

          let msg: { type: string; activity?: AgentActivity; result?: CampaignResult; error?: string };
          try {
            msg = JSON.parse(json) as typeof msg;
          } catch {
            continue;
          }

          if (msg.type === "activity" && msg.activity) {
            setActivity({ ...msg.activity });
          } else if (msg.type === "result" && msg.result) {
            setResult(msg.result);
            setAppState("done");
            setTimeout(() => {
              resultRef.current?.scrollIntoView({ behavior: "smooth" });
            }, 100);
          } else if (msg.type === "error") {
            throw new Error(msg.error ?? "Unknown error");
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      setAppState("error");
    }
  };

  const handleReset = () => {
    setAppState("idle");
    setActivity(INITIAL_ACTIVITY);
    setResult(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Hero / Input Section */}
      <section className="max-w-3xl mx-auto px-4 py-16">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-900/40">
              R
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100">
              RepurposeOS
            </h1>
          </div>
          <p className="text-zinc-400 text-lg">
            One piece of content.{" "}
            <span className="text-zinc-200">An entire social campaign.</span>
          </p>
          <p className="text-zinc-600 text-sm mt-2">
            AI agents that analyze, strategize, generate, critique, and optimize
            — all in one run.
          </p>
        </div>

        {/* Input card */}
        <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 shadow-2xl shadow-black/40">
          <ContentInput
            onSubmit={handleSubmit}
            isLoading={appState === "running"}
          />
        </div>

        {/* Error */}
        {appState === "error" && error && (
          <div className="mt-4 bg-red-950/40 border border-red-800/50 rounded-xl p-4">
            <p className="text-red-400 font-medium text-sm">⚠ {error}</p>
            <button
              onClick={handleReset}
              className="text-xs text-red-400 hover:text-red-300 mt-2 underline"
            >
              Try again
            </button>
          </div>
        )}
      </section>

      {/* Running state — show agent activity */}
      {appState === "running" && (
        <section className="max-w-3xl mx-auto px-4 pb-10">
          <div className="grid grid-cols-1 gap-4">
            <AgentActivityPanel activity={activity} />
          </div>
        </section>
      )}

      {/* Results */}
      {appState === "done" && result && (
        <section ref={resultRef} className="max-w-6xl mx-auto px-4 pb-20">
          {/* Campaign header */}
          <div className="mb-6">
            <CampaignHeader result={result} onReset={handleReset} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left sidebar */}
            <div className="space-y-6">
              {/* Agent Activity summary */}
              <AgentActivityPanel activity={result.agentActivity} />

              {/* Quality score */}
              <QualityScore
                critic={result.critic}
                optimizer={result.optimized}
              />
            </div>

            {/* Main content area */}
            <div className="lg:col-span-2 space-y-6">
              {/* Platform scores */}
              <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-5">
                <PlatformScores scores={result.strategy.platformScores} />
              </div>

              {/* Platform content tabs */}
              <PlatformTabs result={result} />
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-800 text-center py-6 text-xs text-zinc-700">
        RepurposeOS — built for hackathon &middot; powered by AI agents
      </footer>
    </main>
  );
}

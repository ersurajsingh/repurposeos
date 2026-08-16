"use client";

import type { CampaignResult } from "@/lib/schemas/campaign";
import { ExportButton } from "@/components/ExportButton";

interface CampaignHeaderProps {
  result: CampaignResult;
  onReset: () => void;
}

function objectiveLabel(o: string): string {
  return o.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function CampaignHeader({ result, onReset }: CampaignHeaderProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs bg-emerald-900/60 text-emerald-300 border border-emerald-700/40 px-2 py-0.5 rounded-full font-medium">
              Campaign Ready
            </span>
            <span className="text-xs text-zinc-600">
              {new Date(result.generatedAt).toLocaleTimeString()}
            </span>
          </div>
          <h2 className="text-xl font-bold text-zinc-100 leading-tight">
            {result.sourceTitle ?? "Campaign"}
          </h2>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <ExportButton result={result} />
          <button
            onClick={onReset}
            className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors px-3 py-2 rounded-lg border border-zinc-700 hover:border-zinc-500"
          >
            New Campaign
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
            Objective
          </p>
          <p className="text-zinc-200 font-medium text-sm">
            {objectiveLabel(result.input.objective)}
          </p>
        </div>
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
            Target Audience
          </p>
          <p className="text-zinc-200 font-medium text-sm">
            {result.input.targetAudience}
          </p>
        </div>
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
            Brand Voice
          </p>
          <p className="text-zinc-200 font-medium text-sm capitalize">
            {result.input.brandVoice}
          </p>
        </div>
      </div>

      <div>
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
          Source Summary
        </p>
        <p className="text-zinc-400 text-sm leading-relaxed">
          {result.analysis.summary}
        </p>
      </div>

      <div className="mt-4 border-t border-zinc-700/50 pt-4">
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
          Key Insights
        </p>
        <div className="flex flex-wrap gap-2">
          {result.analysis.keyInsights.slice(0, 5).map((insight, i) => (
            <span
              key={i}
              className="text-xs bg-zinc-800 border border-zinc-700/60 text-zinc-300 px-2.5 py-1 rounded-full"
            >
              {insight}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

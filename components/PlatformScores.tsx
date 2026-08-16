"use client";

import type { PlatformScore } from "@/lib/schemas/campaign";

interface PlatformScoresProps {
  scores: PlatformScore[];
}

const PLATFORM_ICONS: Record<string, string> = {
  linkedin: "in",
  x: "𝕏",
  email: "✉",
  instagram: "◈",
};

const PLATFORM_COLORS: Record<string, string> = {
  linkedin: "from-blue-500 to-blue-600",
  x: "from-zinc-400 to-zinc-500",
  email: "from-violet-500 to-violet-600",
  instagram: "from-pink-500 to-rose-500",
};

const PLATFORM_BG: Record<string, string> = {
  linkedin: "bg-blue-950/40 border-blue-800/30",
  x: "bg-zinc-800/40 border-zinc-700/30",
  email: "bg-violet-950/40 border-violet-800/30",
  instagram: "bg-pink-950/40 border-pink-800/30",
};

export function PlatformScores({ scores }: PlatformScoresProps) {
  const sorted = [...scores].sort((a, b) => b.score - a.score);

  return (
    <div>
      <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">
        Platform Opportunity
      </h3>
      <div className="space-y-3">
        {sorted.map((ps) => (
          <div
            key={ps.platform}
            className={`rounded-xl border p-4 ${PLATFORM_BG[ps.platform] ?? "bg-zinc-800/40 border-zinc-700/30"}`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg w-6 text-center">
                  {PLATFORM_ICONS[ps.platform] ?? "•"}
                </span>
                <span className="font-semibold text-zinc-200 capitalize">
                  {ps.platform === "x" ? "X / Twitter" : ps.platform}
                </span>
              </div>
              <span className="text-2xl font-bold text-zinc-100">
                {ps.score}
                <span className="text-sm text-zinc-500 font-normal">/100</span>
              </span>
            </div>
            {/* Score bar */}
            <div className="h-2 bg-zinc-700 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${PLATFORM_COLORS[ps.platform] ?? "from-zinc-400 to-zinc-500"} transition-all duration-700`}
                style={{ width: `${ps.score}%` }}
              />
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">{ps.reason}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import type { CriticOutput, OptimizerOutput } from "@/lib/schemas/campaign";

interface QualityScoreProps {
  critic: CriticOutput;
  optimizer: OptimizerOutput;
}

function ScoreBar({ score, label }: { score: number; label: string }) {
  const color =
    score >= 90
      ? "bg-emerald-500"
      : score >= 75
        ? "bg-indigo-500"
        : score >= 60
          ? "bg-amber-500"
          : "bg-red-500";

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-zinc-400 w-36 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-zinc-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-zinc-200 w-8 text-right">
        {score}
      </span>
    </div>
  );
}

export function QualityScore({ critic, optimizer }: QualityScoreProps) {
  // Average across all platform critiques
  const avg = (key: keyof typeof critic.platformCritiques[0]) => {
    const vals = critic.platformCritiques.map((c) => c[key] as number);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  };

  const score = critic.overallScore;
  const scoreColor =
    score >= 90
      ? "text-emerald-400"
      : score >= 75
        ? "text-indigo-400"
        : score >= 60
          ? "text-amber-400"
          : "text-red-400";

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-5">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
            Campaign Quality
          </h3>
          <div className={`text-5xl font-bold mt-1 ${scoreColor}`}>
            {score}
            <span className="text-xl text-zinc-500 font-normal">/100</span>
          </div>
        </div>
        {optimizer.improvementsCount > 0 && (
          <div className="bg-indigo-950/60 border border-indigo-800/40 rounded-lg px-3 py-2 text-right">
            <div className="text-indigo-300 font-semibold text-sm">
              {optimizer.improvementsCount} improvement
              {optimizer.improvementsCount !== 1 ? "s" : ""}
            </div>
            <div className="text-xs text-zinc-500">auto-optimized</div>
          </div>
        )}
      </div>

      <div className="space-y-2.5 mb-4">
        <ScoreBar score={avg("platformFit")} label="Platform Fit" />
        <ScoreBar score={avg("clarity")} label="Clarity" />
        <ScoreBar score={avg("hookStrength")} label="Hook Strength" />
        <ScoreBar score={avg("brandVoice")} label="Brand Voice" />
        <ScoreBar score={avg("sourceConsistency")} label="Source Consistency" />
        <ScoreBar score={avg("cta")} label="CTA" />
      </div>

      {optimizer.improvementsSummary.length > 0 && (
        <div className="border-t border-zinc-700 pt-3 mt-3">
          <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">
            Optimizer applied
          </p>
          <ul className="space-y-1">
            {optimizer.improvementsSummary.map((imp, i) => (
              <li key={i} className="text-xs text-zinc-400 flex gap-2">
                <span className="text-indigo-400 shrink-0">→</span>
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

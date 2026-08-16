"use client";

import type { AgentActivity } from "@/lib/schemas/campaign";

interface AgentActivityProps {
  activity: AgentActivity;
}

const AGENTS: { key: keyof AgentActivity; label: string }[] = [
  { key: "analyst", label: "Content Analyst" },
  { key: "strategist", label: "Campaign Strategist" },
  { key: "router", label: "Platform Router" },
  { key: "linkedin", label: "LinkedIn Agent" },
  { key: "x", label: "X Agent" },
  { key: "email", label: "Email Agent" },
  { key: "instagram", label: "Instagram Agent" },
  { key: "critic", label: "Quality Critic" },
  { key: "optimizer", label: "Content Optimizer" },
];

function StatusIcon({ status }: { status: string }) {
  if (status === "complete")
    return (
      <span className="text-emerald-400 font-bold text-sm" aria-label="complete">
        ✓
      </span>
    );
  if (status === "running")
    return (
      <span className="text-indigo-400 animate-spin inline-block text-sm" aria-label="running">
        ⟳
      </span>
    );
  if (status === "error")
    return (
      <span className="text-red-400 font-bold text-sm" aria-label="error">
        ✗
      </span>
    );
  return (
    <span className="text-zinc-600 text-sm" aria-label="pending">
      ○
    </span>
  );
}

export function AgentActivityPanel({ activity }: AgentActivityProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">
        Agent Activity
      </h3>
      <div className="space-y-2.5">
        {AGENTS.map(({ key, label }) => {
          const status = activity[key];
          return (
            <div key={key} className="flex items-center gap-3">
              <div className="w-5 flex justify-center">
                <StatusIcon status={status} />
              </div>
              <span
                className={`text-sm font-medium ${
                  status === "complete"
                    ? "text-zinc-300"
                    : status === "running"
                      ? "text-indigo-300"
                      : status === "error"
                        ? "text-red-400"
                        : "text-zinc-600"
                }`}
              >
                {label}
              </span>
              {status === "running" && (
                <span className="text-xs text-indigo-400 animate-pulse">
                  processing...
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

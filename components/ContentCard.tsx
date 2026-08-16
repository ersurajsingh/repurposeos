"use client";

import { useState } from "react";
import type { PlatformCritique } from "@/lib/schemas/campaign";

interface ContentCardProps {
  title: string;
  content: React.ReactNode;
  critique?: PlatformCritique;
  rawContent?: React.ReactNode;
  copyText: string;
}

export function ContentCard({
  title,
  content,
  critique,
  rawContent,
  copyText,
}: ContentCardProps) {
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const [showCritique, setShowCritique] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const el = document.createElement("textarea");
      el.value = copyText;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-700/60">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-zinc-200">{title}</span>
          {critique && (
            <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">
              Quality: {critique.overallQuality}/100
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {rawContent && (
            <button
              onClick={() => setShowRaw(!showRaw)}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors px-2 py-1 rounded border border-zinc-700 hover:border-zinc-500"
            >
              {showRaw ? "Show Optimized" : "Show Original"}
            </button>
          )}
          {critique && (
            <button
              onClick={() => setShowCritique(!showCritique)}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors px-2 py-1 rounded border border-zinc-700 hover:border-zinc-500"
            >
              {showCritique ? "Hide Feedback" : "Critic Feedback"}
            </button>
          )}
          <button
            onClick={handleCopy}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
              copied
                ? "bg-emerald-900/60 text-emerald-300 border border-emerald-700"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {showRaw ? rawContent : content}

        {/* Critique panel */}
        {showCritique && critique && (
          <div className="mt-5 pt-5 border-t border-zinc-700/60">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {[
                { label: "Platform Fit", val: critique.platformFit },
                { label: "Clarity", val: critique.clarity },
                { label: "Hook", val: critique.hookStrength },
                { label: "Brand Voice", val: critique.brandVoice },
                { label: "Source", val: critique.sourceConsistency },
                { label: "Formatting", val: critique.formatting },
                { label: "CTA", val: critique.cta },
                { label: "Overall", val: critique.overallQuality },
              ].map(({ label, val }) => (
                <div
                  key={label}
                  className="bg-zinc-800 rounded-lg p-2.5 text-center"
                >
                  <div className="text-lg font-bold text-zinc-200">{val}</div>
                  <div className="text-xs text-zinc-500">{label}</div>
                </div>
              ))}
            </div>
            {critique.issues.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5">
                  Issues
                </p>
                <ul className="space-y-1">
                  {critique.issues.map((issue, i) => (
                    <li key={i} className="text-sm text-zinc-400 flex gap-2">
                      <span className="text-amber-400 shrink-0">•</span>
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {critique.recommendations.length > 0 && (
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5">
                  Recommendations
                </p>
                <ul className="space-y-1">
                  {critique.recommendations.map((rec, i) => (
                    <li key={i} className="text-sm text-zinc-400 flex gap-2">
                      <span className="text-indigo-400 shrink-0">→</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

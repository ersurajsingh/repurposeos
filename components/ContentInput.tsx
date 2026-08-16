"use client";

import { useState } from "react";
import { DEMO_ARTICLE } from "@/lib/demo/sample-article";
import type { CampaignInput } from "@/lib/schemas/campaign";

interface ContentInputProps {
  onSubmit: (input: CampaignInput) => void;
  isLoading: boolean;
}

const OBJECTIVES = [
  { value: "awareness", label: "Awareness" },
  { value: "engagement", label: "Engagement" },
  { value: "education", label: "Education" },
  { value: "lead_generation", label: "Lead Generation" },
  { value: "product_launch", label: "Product Launch" },
];

const VOICES = [
  { value: "professional", label: "Professional" },
  { value: "technical", label: "Technical" },
  { value: "conversational", label: "Conversational" },
  { value: "authoritative", label: "Authoritative" },
  { value: "casual", label: "Casual" },
];

export function ContentInput({ onSubmit, isLoading }: ContentInputProps) {
  const [inputMode, setInputMode] = useState<"text" | "url">("text");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [objective, setObjective] = useState<CampaignInput["objective"]>("awareness");
  const [targetAudience, setTargetAudience] = useState("");
  const [brandVoice, setBrandVoice] = useState<CampaignInput["brandVoice"]>("professional");
  const [urlFetching, setUrlFetching] = useState(false);
  const [urlError, setUrlError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loadDemo = () => {
    setInputMode("text");
    setContent(DEMO_ARTICLE.content);
    setObjective("education");
    setTargetAudience("Software developers and engineering leaders");
    setBrandVoice("professional");
    setErrors({});
  };

  const handleUrlFetch = async () => {
    if (!url.trim()) return;
    setUrlFetching(true);
    setUrlError("");
    try {
      const res = await fetch("/api/parse-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json() as { success?: boolean; content?: string; error?: string };
      if (!res.ok || !data.success) {
        setUrlError(
          data.error ?? "Failed to fetch URL. Please paste the content instead."
        );
      } else {
        setContent(data.content ?? "");
        setInputMode("text");
      }
    } catch {
      setUrlError("Network error. Please paste the content instead.");
    } finally {
      setUrlFetching(false);
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (inputMode === "text" && !content.trim()) {
      errs.content = "Please paste article content or try the demo.";
    }
    if (inputMode === "url" && !url.trim()) {
      errs.url = "Please enter a URL.";
    }
    if (!targetAudience.trim()) {
      errs.targetAudience = "Please describe your target audience.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || isLoading) return;

    const input: CampaignInput = {
      content: inputMode === "text" ? content : url,
      sourceUrl: inputMode === "url" ? url : undefined,
      objective,
      targetAudience,
      brandVoice,
    };
    onSubmit(input);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Input mode toggle */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="flex bg-zinc-800 rounded-lg p-1 gap-1">
            <button
              type="button"
              onClick={() => setInputMode("text")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                inputMode === "text"
                  ? "bg-zinc-600 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Paste Text
            </button>
            <button
              type="button"
              onClick={() => setInputMode("url")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                inputMode === "url"
                  ? "bg-zinc-600 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Article URL
            </button>
          </div>
          <button
            type="button"
            onClick={loadDemo}
            className="ml-auto text-xs text-indigo-400 hover:text-indigo-300 transition-colors border border-indigo-800/50 hover:border-indigo-700 px-3 py-1.5 rounded-lg bg-indigo-950/30"
          >
            ✦ Try Demo Content
          </button>
        </div>

        {inputMode === "text" ? (
          <div>
            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setErrors((p) => ({ ...p, content: "" }));
              }}
              placeholder="Paste your article, blog post, or long-form content here..."
              rows={8}
              className={`w-full bg-zinc-800/60 border rounded-xl px-4 py-3 text-zinc-200 placeholder:text-zinc-600 text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 transition-all ${
                errors.content
                  ? "border-red-700 focus:ring-red-800"
                  : "border-zinc-700 focus:ring-indigo-700"
              }`}
            />
            {errors.content && (
              <p className="text-xs text-red-400 mt-1">{errors.content}</p>
            )}
          </div>
        ) : (
          <div>
            <div className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setErrors((p) => ({ ...p, url: "" }));
                  setUrlError("");
                }}
                placeholder="https://example.com/article"
                className={`flex-1 bg-zinc-800/60 border rounded-xl px-4 py-3 text-zinc-200 placeholder:text-zinc-600 text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.url || urlError
                    ? "border-red-700 focus:ring-red-800"
                    : "border-zinc-700 focus:ring-indigo-700"
                }`}
              />
              <button
                type="button"
                onClick={handleUrlFetch}
                disabled={urlFetching || !url.trim()}
                className="bg-zinc-700 hover:bg-zinc-600 disabled:opacity-40 text-zinc-200 px-4 py-2 rounded-xl text-sm font-medium transition-all shrink-0"
              >
                {urlFetching ? "Fetching..." : "Fetch"}
              </button>
            </div>
            {(errors.url || urlError) && (
              <p className="text-xs text-red-400 mt-1">
                {errors.url || urlError}
              </p>
            )}
            {urlError && (
              <p className="text-xs text-zinc-500 mt-1">
                Tip: Switch to &quot;Paste Text&quot; and paste the article
                content directly.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Options row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Objective */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
            Campaign Objective
          </label>
          <select
            value={objective}
            onChange={(e) =>
              setObjective(e.target.value as CampaignInput["objective"])
            }
            className="w-full bg-zinc-800/60 border border-zinc-700 rounded-xl px-3 py-2.5 text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-700 appearance-none cursor-pointer"
          >
            {OBJECTIVES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {/* Brand Voice */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
            Brand Voice
          </label>
          <select
            value={brandVoice}
            onChange={(e) =>
              setBrandVoice(e.target.value as CampaignInput["brandVoice"])
            }
            className="w-full bg-zinc-800/60 border border-zinc-700 rounded-xl px-3 py-2.5 text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-700 appearance-none cursor-pointer"
          >
            {VOICES.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        {/* Target Audience */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
            Target Audience
          </label>
          <input
            type="text"
            value={targetAudience}
            onChange={(e) => {
              setTargetAudience(e.target.value);
              setErrors((p) => ({ ...p, targetAudience: "" }));
            }}
            placeholder="e.g. software developers"
            className={`w-full bg-zinc-800/60 border rounded-xl px-3 py-2.5 text-zinc-200 placeholder:text-zinc-600 text-sm focus:outline-none focus:ring-2 transition-all ${
              errors.targetAudience
                ? "border-red-700 focus:ring-red-800"
                : "border-zinc-700 focus:ring-indigo-700"
            }`}
          />
          {errors.targetAudience && (
            <p className="text-xs text-red-400 mt-1">{errors.targetAudience}</p>
          )}
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl text-base transition-all shadow-lg shadow-indigo-900/30 flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <span className="animate-spin inline-block">⟳</span>
            Building Campaign...
          </>
        ) : (
          <>
            <span>⚡</span>
            Build Campaign
          </>
        )}
      </button>
    </form>
  );
}

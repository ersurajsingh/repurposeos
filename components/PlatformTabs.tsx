"use client";

import { useState } from "react";
import { ContentCard } from "@/components/ContentCard";
import type {
  CampaignResult,
  LinkedInContent,
  XThread,
  EmailContent,
  InstagramContent,
  PlatformCritique,
} from "@/lib/schemas/campaign";

interface PlatformTabsProps {
  result: CampaignResult;
}

const TABS = [
  { id: "linkedin", label: "LinkedIn", icon: "in" },
  { id: "x", label: "X Thread", icon: "𝕏" },
  { id: "email", label: "Email", icon: "✉" },
  { id: "instagram", label: "Instagram", icon: "◈" },
];

function LinkedInDisplay({ content }: { content: LinkedInContent }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
          Hook
        </p>
        <p className="text-zinc-200 font-medium leading-relaxed">
          {content.hook}
        </p>
      </div>
      <div>
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
          Post Body
        </p>
        <p className="text-zinc-300 whitespace-pre-wrap leading-relaxed text-sm">
          {content.body}
        </p>
      </div>
      <div>
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
          CTA
        </p>
        <p className="text-zinc-200 text-sm">{content.cta}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {content.hashtags.map((tag) => (
          <span
            key={tag}
            className="text-xs bg-blue-950/60 text-blue-300 border border-blue-800/40 px-2 py-0.5 rounded-full"
          >
            #{tag}
          </span>
        ))}
      </div>
    </div>
  );
}

function XThreadDisplay({ content }: { content: XThread }) {
  return (
    <div className="space-y-3">
      {[
        { label: "1 / Opening", text: content.openingTweet },
        ...content.thread.map((t, i) => ({
          label: `${i + 2} / Thread`,
          text: t.text,
        })),
        {
          label: `${content.thread.length + 2} / CTA`,
          text: content.closingCta,
        },
      ].map(({ label, text }, i) => (
        <div
          key={i}
          className="flex gap-3 bg-zinc-800/50 border border-zinc-700/40 rounded-lg p-3"
        >
          <span className="text-xs text-zinc-600 w-16 shrink-0 pt-0.5 font-mono">
            {label}
          </span>
          <div className="flex-1">
            <p className="text-sm text-zinc-300 leading-relaxed">{text}</p>
            <p className="text-xs text-zinc-600 mt-1">{text.length}/280</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmailDisplay({ content }: { content: EmailContent }) {
  return (
    <div className="space-y-4">
      <div className="bg-zinc-800/40 border border-zinc-700/40 rounded-lg p-4">
        <div className="mb-2">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">
            Subject Line
          </span>
          <p className="text-zinc-200 font-semibold mt-0.5">
            {content.subjectLine}
          </p>
        </div>
        <div>
          <span className="text-xs text-zinc-500 uppercase tracking-wider">
            Preview Text
          </span>
          <p className="text-zinc-400 text-sm mt-0.5">{content.previewText}</p>
        </div>
      </div>
      <div>
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
          Body
        </p>
        <p className="text-zinc-300 whitespace-pre-wrap leading-relaxed text-sm">
          {content.body}
        </p>
      </div>
      <div className="bg-indigo-950/40 border border-indigo-800/30 rounded-lg p-3">
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
          CTA
        </p>
        <p className="text-indigo-300 font-medium text-sm">{content.cta}</p>
      </div>
    </div>
  );
}

function InstagramDisplay({ content }: { content: InstagramContent }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
          Concept
        </p>
        <p className="text-zinc-300 text-sm italic">{content.concept}</p>
      </div>
      <div>
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
          Carousel Slides
        </p>
        <div className="grid gap-2">
          {content.slides.map((slide) => (
            <div
              key={slide.slideNumber}
              className="bg-zinc-800/50 border border-zinc-700/40 rounded-lg p-3"
            >
              <div className="flex items-start gap-3">
                <span className="text-xs font-bold text-pink-400 bg-pink-950/40 border border-pink-800/30 w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                  {slide.slideNumber}
                </span>
                <div>
                  <p className="text-sm font-semibold text-zinc-200">
                    {slide.heading}
                  </p>
                  <p className="text-sm text-zinc-400 mt-0.5">{slide.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
          Caption
        </p>
        <p className="text-zinc-300 text-sm whitespace-pre-wrap leading-relaxed">
          {content.caption}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {content.hashtags.map((tag) => (
          <span
            key={tag}
            className="text-xs bg-pink-950/40 text-pink-300 border border-pink-800/30 px-2 py-0.5 rounded-full"
          >
            #{tag}
          </span>
        ))}
      </div>
    </div>
  );
}

function getCopyText(
  tabId: string,
  optimized: CampaignResult["optimized"]
): string {
  switch (tabId) {
    case "linkedin": {
      const li = optimized.linkedin;
      return `${li.hook}\n\n${li.body}\n\n${li.cta}\n\n${li.hashtags.map((h) => `#${h}`).join(" ")}`;
    }
    case "x": {
      const x = optimized.x;
      return [
        x.openingTweet,
        ...x.thread.map((t) => t.text),
        x.closingCta,
      ].join("\n\n");
    }
    case "email": {
      const em = optimized.email;
      return `Subject: ${em.subjectLine}\nPreview: ${em.previewText}\n\n${em.body}\n\nCTA: ${em.cta}`;
    }
    case "instagram": {
      const ig = optimized.instagram;
      const slides = ig.slides
        .map((s) => `Slide ${s.slideNumber}: ${s.heading}\n${s.body}`)
        .join("\n\n");
      return `${ig.concept}\n\n${slides}\n\nCaption:\n${ig.caption}\n\n${ig.hashtags.map((h) => `#${h}`).join(" ")}`;
    }
    default:
      return "";
  }
}

export function PlatformTabs({ result }: PlatformTabsProps) {
  const [activeTab, setActiveTab] = useState("linkedin");

  const getCritique = (platform: string): PlatformCritique | undefined =>
    result.critic.platformCritiques.find((c) => c.platform === platform);

  const renderContent = (tabId: string, optimized: boolean) => {
    const data = optimized ? result.optimized : result.content;
    switch (tabId) {
      case "linkedin":
        return <LinkedInDisplay content={data.linkedin} />;
      case "x":
        return <XThreadDisplay content={data.x} />;
      case "email":
        return <EmailDisplay content={data.email} />;
      case "instagram":
        return <InstagramDisplay content={data.instagram} />;
    }
  };

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 mb-4 bg-zinc-900 border border-zinc-700 rounded-xl p-1">
        {TABS.map((tab) => {
          const critique = getCritique(tab.id);
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-zinc-700 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              {critique && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    critique.overallQuality >= 85
                      ? "bg-emerald-900/60 text-emerald-400"
                      : critique.overallQuality >= 70
                        ? "bg-indigo-900/60 text-indigo-400"
                        : "bg-amber-900/60 text-amber-400"
                  }`}
                >
                  {critique.overallQuality}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active tab content */}
      <ContentCard
        title={TABS.find((t) => t.id === activeTab)?.label ?? ""}
        content={renderContent(activeTab, true)}
        rawContent={renderContent(activeTab, false)}
        critique={getCritique(activeTab)}
        copyText={getCopyText(activeTab, result.optimized)}
      />
    </div>
  );
}
